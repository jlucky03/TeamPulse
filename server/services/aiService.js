/**
 * AI Insight service: all LLM (Groq/OpenAI) logic for team health.
 * Summarizes team pulses into Main Blockers and Burnout Risk.
 */

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

function buildPrompt(pulses) {
  const lines = pulses.map((p) => {
    const name = p.userId?.name ?? 'Unknown';
    return `- ${name} (${p.dayKey}): mood="${p.mood}"${p.blockers ? ` blockers="${p.blockers}"` : ''}${p.note ? ` note="${p.note}"` : ''}`;
  });
  return `You are a team health analyst. Based on these daily pulse entries from the last 7 days, respond with exactly two things in valid JSON only (no markdown, no extra text):

1) mainBlockers: array of 3-5 short strings summarizing the MAIN recurring blockers or pain points across the team. Be specific and actionable.
2) burnoutRiskScore: a number from 1 (low risk) to 10 (high risk) for projected team burnout based on mood trends and blockers.

Pulse entries (one per line):
${lines.join('\n')}

Respond with only this JSON object:
{"mainBlockers":["...","..."],"burnoutRiskScore":N}`;
}

async function callGroq(pulses) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY is not set');

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: buildPrompt(pulses) }],
      temperature: 0.3,
      max_tokens: 512,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq API error: ${res.status} ${err}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error('Empty response from Groq');
  return content;
}

async function callOpenAI(pulses) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY is not set');

  const res = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: buildPrompt(pulses) }],
      temperature: 0.3,
      max_tokens: 512,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI API error: ${res.status} ${err}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error('Empty response from OpenAI');
  return content;
}

/**
 * @param {Array} pulses - Pulse docs with userId populated (name)
 * @returns {{ mainBlockers: string[], burnoutRiskScore: number }}
 */
export async function summarizePulses(pulses) {
  if (!pulses?.length) {
    return { mainBlockers: [], burnoutRiskScore: 0 };
  }

  const content = process.env.OPENAI_API_KEY
    ? await callOpenAI(pulses)
    : await callGroq(pulses);

  const jsonStr = content
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(jsonStr);

  const mainBlockers = Array.isArray(parsed.mainBlockers) ? parsed.mainBlockers : [];
  const burnoutRiskScore =
    typeof parsed.burnoutRiskScore === 'number'
      ? Math.min(10, Math.max(0, parsed.burnoutRiskScore))
      : 0;

  return { mainBlockers, burnoutRiskScore };
}
