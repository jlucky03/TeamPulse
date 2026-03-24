import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Activity, AlertCircle, Brain, Users } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const res = await api.get(`/api/admin/team-health?teamId=${user.teamId}`);
        setInsight(res.data);
      } catch (err) {
        console.error("AI Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHealth();
  }, [user.teamId]);

  // Fetch mood stats for the chart
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get(`/api/admin/stats?teamId=${user.teamId}`);
        // Expecting [{ mood: 'great', count: 5 }, ... ] or similar
        const mapped = (res.data || []).map((d) => ({ name: d.mood, value: d.count }));
        setMoodData(mapped);
      } catch (err) {
        // If endpoint missing or fails, keep empty state
        console.warn('Failed to load mood stats:', err.response?.data?.message || err.message);
      }
    };
    fetchStats();
  }, [user.teamId]);

  const [moodData, setMoodData] = useState([]);

  if (loading) return <div className="p-10 text-center animate-pulse">AI is reading team pulses...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <Activity className="text-indigo-600" /> Team Health Intelligence
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Burnout Risk Card */}
        <div className={`p-6 rounded-2xl shadow-sm border ${(insight?.burnoutRiskScore || 0) > 6 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
          <div className="flex justify-between items-start">
            <h3 className="text-sm font-medium text-gray-600">Burnout Risk</h3>
            <AlertCircle className={(insight?.burnoutRiskScore || 0) > 6 ? 'text-red-500' : 'text-green-500'} />
          </div>
          <p className="text-4xl font-bold mt-2">{insight?.burnoutRiskScore || 0}/10</p>
          <p className="text-xs mt-2 text-gray-500">Based on {insight?.pulseCount || 0} recent check-ins</p>
        </div>

        {/* AI Insight Card (Bento Style) */}
        <div className="md:col-span-2 p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-sm font-medium text-gray-600 flex items-center gap-2 mb-4">
            <Brain size={16} className="text-purple-600" /> AI-Generated Summary
          </h3>
          <div className="flex flex-wrap gap-2">
            {(insight?.mainBlockers || []).map((b, i) => (
              <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium border border-indigo-100">
                ✨ {b}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Placeholder for Chart - Real-world apps use data here */}
      <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 h-64">
        <h3 className="text-sm font-medium text-gray-600 mb-4">Mood Trends (Last 7 Days)</h3>
        {moodData.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-sm text-gray-500">No mood stats available.</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={moodData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} style={{ fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#4f46e5" radius={[6, 6, 6, 6]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;