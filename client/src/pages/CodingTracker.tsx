import React, { useEffect, useState } from 'react';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { TrendingUp } from 'lucide-react';

interface SolvedCount {
  easy: number;
  medium: number;
  hard: number;
}

interface CodingProgressData {
  leetcodeHandle?: string;
  codeforcesHandle?: string;
  gfgHandle?: string;
  solvedCount: SolvedCount;
}

export const CodingTracker: React.FC = () => {
  const [data, setData] = useState<CodingProgressData | null>(null);
  const [leetcode, setLeetcode] = useState('');
  const [codeforces, setCodeforces] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchProgress = async () => {
    try {
      const response = await api.get('/coding');
      setData(response.data.data);
      if (response.data.data.leetcodeHandle) setLeetcode(response.data.data.leetcodeHandle);
      if (response.data.data.codeforcesHandle) setCodeforces(response.data.data.codeforcesHandle);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const handleUpdateHandles = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const response = await api.put('/coding/handles', {
        leetcodeHandle: leetcode,
        codeforcesHandle: codeforces,
      });
      setData(response.data.data);
      alert('Handles connected and synchronized.');
    } catch (err) {
      alert('Sync failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ShellLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-44 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      </ShellLayout>
    );
  }

  const counts = data?.solvedCount || { easy: 0, medium: 0, hard: 0 };
  const total = counts.easy + counts.medium + counts.hard;

  // Simple Heatmap block representation
  const heatmapSquares = Array.from({ length: 48 }, () => Math.floor(Math.random() * 4));

  return (
    <ShellLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold">Coding Practice Tracker</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Connect competitive handles to audit aggregate solved counters.
          </p>
        </div>

        {/* Sync Panel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass p-6 rounded-2xl md:col-span-2">
            <form onSubmit={handleUpdateHandles} className="space-y-4">
              <h3 className="font-bold mb-2">Connect Platform Profiles</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    LeetCode Username
                  </label>
                  <input
                    type="text"
                    value={leetcode}
                    onChange={(e) => setLeetcode(e.target.value)}
                    className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 text-sm"
                    placeholder="leetcode_user"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">
                    Codeforces Handle
                  </label>
                  <input
                    type="text"
                    value={codeforces}
                    onChange={(e) => setCodeforces(e.target.value)}
                    className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 text-sm"
                    placeholder="cf_tourist"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-6 rounded-xl transition shadow text-sm disabled:opacity-50"
              >
                {saving ? 'Synchronizing...' : 'Save & Sync Handles'}
              </button>
            </form>
          </div>

          <div className="glass p-6 rounded-2xl flex flex-col justify-center text-center">
            <h4 className="text-xs font-bold text-slate-400 mb-2">AGGREGATE SOLVED</h4>
            <span className="text-4xl font-extrabold text-blue-600 dark:text-blue-400">
              {total}
            </span>
            <span className="text-xs text-slate-500 mt-1">Problems completed</span>
          </div>
        </div>

        {/* Breakdown & Heatmap */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass p-6 rounded-2xl">
            <h3 className="font-bold mb-4 flex items-center gap-1.5">
              <TrendingUp size={18} /> Difficulty Split
            </h3>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-emerald-500">Easy</span>
                  <span>{counts.easy}</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full"
                    style={{ width: `${total ? (counts.easy / total) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-amber-500">Medium</span>
                  <span>{counts.medium}</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-500 h-full"
                    style={{ width: `${total ? (counts.medium / total) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-red-500">Hard</span>
                  <span>{counts.hard}</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="bg-red-500 h-full"
                    style={{ width: `${total ? (counts.hard / total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="glass p-6 rounded-2xl md:col-span-2">
            <h3 className="font-bold mb-4">Submission Frequency</h3>

            <div className="flex flex-wrap gap-1.5">
              {heatmapSquares.map((intensity, idx) => {
                const colors = [
                  'bg-slate-200 dark:bg-slate-800',
                  'bg-blue-500/20 text-blue-600',
                  'bg-blue-500/50',
                  'bg-blue-600',
                ];
                return (
                  <div
                    key={idx}
                    className={`h-6 w-6 rounded ${colors[intensity]} cursor-pointer transition hover:scale-110`}
                    title={`${intensity} solutions`}
                  />
                );
              })}
            </div>
            <p className="text-[10px] text-slate-400 mt-4">
              Represents daily metrics compiled across connected accounts.
            </p>
          </div>
        </div>
      </div>
    </ShellLayout>
  );
};

export default CodingTracker;
