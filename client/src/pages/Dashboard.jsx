import { useEffect, useState } from 'react';
import DailyPulseForm from '../components/DailyPulseForm.jsx';
import api from '../services/api.js';

const MOOD_EMOJI = {
  struggling: '😣',
  low: '😔',
  ok: '😐',
  good: '🙂',
  great: '😊',
};

function formatDate(dayKeyOrDate) {
  if (!dayKeyOrDate) return '—';
  const str = String(dayKeyOrDate);
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [y, m, d] = str.split('-');
    const date = new Date(y, Number(m) - 1, d);
    return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }
  return new Date(str).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export default function Dashboard() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHistory = async () => {
    try {
      setError(null);
      const { data } = await api.get('/api/pulses/my-history');
      setHistory(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load history');
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="mx-auto max-w-2xl space-y-8 px-4 py-6">
      <section>
        <h1 className="mb-4 text-xl font-semibold text-gray-900">Daily pulse</h1>
        <DailyPulseForm onSuccess={fetchHistory} />
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-gray-800">Your last 7 check-ins</h2>
        {loading ? (
          <p className="text-sm text-gray-500">Loading…</p>
        ) : error ? (
          <p className="text-sm text-red-600" role="alert">{error}</p>
        ) : history.length === 0 ? (
          <p className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
            No pulse history yet. Submit your first check-in above.
          </p>
        ) : (
          <ul className="space-y-3">
            {history.map((pulse) => (
              <li
                key={pulse._id}
                className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-wrap items-start gap-3 sm:flex-nowrap">
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-2xl" role="img" aria-label={pulse.mood}>
                      {MOOD_EMOJI[pulse.mood] ?? '—'}
                    </span>
                    <span className="text-sm font-medium text-gray-700">
                      {formatDate(pulse.dayKey || pulse.createdAt)}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    {pulse.blockers ? (
                      <p className="text-sm text-gray-600">{pulse.blockers}</p>
                    ) : (
                      <p className="text-sm italic text-gray-400">No blockers noted</p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
