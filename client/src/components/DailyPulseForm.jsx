import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';

const MOODS = [
  { value: 'struggling', label: 'Struggling', emoji: '😣' },
  { value: 'low', label: 'Low', emoji: '😔' },
  { value: 'ok', label: 'Ok', emoji: '😐' },
  { value: 'good', label: 'Good', emoji: '🙂' },
  { value: 'great', label: 'Great', emoji: '😊' },
];

const ALREADY_SUBMITTED_MESSAGE = "You have already submitted your pulse for today";
const FRIENDLY_MESSAGE = "You've already checked in today! See you tomorrow.";

export default function DailyPulseForm({ onSuccess }) {
  const { user } = useAuth();
  const [mood, setMood] = useState(null);
  const [blockers, setBlockers] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [success, setSuccess] = useState(false);

  const teamId = user?.teamId;

const handleSubmit = async (e) => {
  e.preventDefault();
  setError(null);
  setLoading(true);

  try {
    const today = new Date().toISOString().split('T')[0];
    
    // Ensure you await the response
    const response = await api.post('/api/pulses', {
      teamId,
      mood,
      blockers: blockers.trim(),
      dayKey: today,
    });

    // If we reach here, it actually worked!
    setSuccess(true);
    setMood(null);
    setBlockers('');
    onSuccess?.(); 
  } catch (err) {
    // Check if the error is specifically a "Duplicate" (400)
    const message = err.response?.data?.message;
    if (err.response?.status === 400 && message === ALREADY_SUBMITTED_MESSAGE) {
        setAlreadySubmitted(true);
    } else {
        setError(message || 'Server did not respond. Check your connection.');
    }
    console.error("Submission failed:", err);
  } finally {
    setLoading(false);
  }
};

  if (alreadySubmitted) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800">
        <p className="font-medium">{FRIENDLY_MESSAGE}</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-800">
        <p className="font-medium">Thanks for checking in! Have a great day.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">How are you feeling today?</p>
          <div className="flex flex-wrap gap-3">
            {MOODS.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setMood(m.value)}
                className={`flex flex-col items-center gap-1 rounded-2xl border-2 px-4 py-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  mood === m.value
                    ? 'scale-105 border-indigo-500 bg-indigo-50 text-indigo-700 shadow'
                    : 'scale-100 border-gray-200 bg-white text-slate-600 hover:border-slate-300 hover:scale-102'
                }`}
                aria-pressed={mood === m.value}
                aria-label={m.label}
              >
                <span className="text-2xl" role="img" aria-hidden>
                  {m.emoji}
                </span>
                <span className="text-xs font-medium">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="blockers" className="mb-1 block text-sm font-medium text-slate-700">
            What is blocking your progress today?
          </label>
          <textarea
            id="blockers"
            value={blockers}
            onChange={(e) => setBlockers(e.target.value)}
            placeholder="Optional – e.g. waiting on design, stuck on a bug…"
            rows={3}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !mood}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Submitting…' : 'Submit pulse'}
        </button>
      </form>
    </div>
  );
}
