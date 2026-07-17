import React, { useEffect, useState } from 'react';
import ShellLayout from '../layouts/ShellLayout';
import { Sparkles, FileText, Code, Flame, Target, Activity } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [stats] = useState({
    interviewScore: 84,
    totalInterviews: 12,
    resumeScore: 78,
    codingSolved: 145,
    streak: 6,
    weeklyActivity: [1, 2, 0, 4, 3, 5, 2], // Sun-Sat
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulating loading for beautiful skeleton demo
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const cards = [
    {
      name: 'AI Interview Score',
      val: `${stats.interviewScore}%`,
      desc: 'Average feedback score',
      icon: Target,
      color: 'text-blue-500 bg-blue-500/10',
    },
    {
      name: 'Total Interviews',
      val: stats.totalInterviews,
      desc: 'Completed drills',
      icon: Sparkles,
      color: 'text-purple-500 bg-purple-500/10',
    },
    {
      name: 'ATS Resume Score',
      val: `${stats.resumeScore}/100`,
      desc: 'Current resume version',
      icon: FileText,
      color: 'text-indigo-500 bg-indigo-500/10',
    },
    {
      name: 'Coding Progress',
      val: stats.codingSolved,
      desc: 'LeetCode / CF problems',
      icon: Code,
      color: 'text-emerald-500 bg-emerald-500/10',
    },
  ];

  if (loading) {
    return (
      <ShellLayout>
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
            ))}
          </div>
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      </ShellLayout>
    );
  }

  return (
    <ShellLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Performance Summary</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Track metrics and readiness indicators.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.name}
                className="glass p-6 rounded-2xl shadow-lg relative overflow-hidden transition-all hover:scale-[1.02]"
              >
                <div className="flex justify-between items-start mb-4">
                  <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                    {c.name}
                  </span>
                  <div className={`p-2.5 rounded-xl ${c.color}`}>
                    <Icon size={20} />
                  </div>
                </div>
                <div className="text-3xl font-bold mb-1">{c.val}</div>
                <span className="text-xs text-slate-400">{c.desc}</span>
              </div>
            );
          })}
        </div>

        {/* Action center */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass p-6 rounded-2xl md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <Activity size={20} className="text-blue-500" />
              <h3 className="font-bold text-lg">Weekly Activity</h3>
            </div>

            <div className="h-44 flex items-end gap-3 px-4 pt-4 border-b border-slate-200 dark:border-slate-800">
              {stats.weeklyActivity.map((val, idx) => {
                const heightPercent = (val / 5) * 100; // max value of 5
                const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                return (
                  <div
                    key={idx}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                  >
                    <div
                      className="w-full bg-blue-600/80 hover:bg-blue-600 rounded-t-lg transition-all shadow-md shadow-blue-500/20"
                      style={{ height: `${Math.max(heightPercent, 5)}%` }}
                    />
                    <span className="text-xs text-slate-400 font-medium mb-1">{days[idx]}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass p-6 rounded-2xl flex flex-col items-center justify-center text-center">
            <div className="h-16 w-16 bg-orange-500/10 text-orange-500 rounded-full flex items-center justify-center mb-4">
              <Flame size={32} className="fill-orange-500 animate-bounce" />
            </div>
            <h3 className="text-2xl font-extrabold">{stats.streak} Days</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5 max-w-[200px]">
              You are on a roll! Complete a drill daily to maintain your learning streak.
            </p>
          </div>
        </div>
      </div>
    </ShellLayout>
  );
};

export default Dashboard;
