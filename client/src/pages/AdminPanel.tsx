import React, { useEffect, useState } from 'react';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { Shield, Users, Server, Database, TrendingUp } from 'lucide-react';

interface Metrics {
  userCount: number;
  interviewCount: number;
  resumeCount: number;
  averageScore: number;
}

export const AdminPanel: React.FC = () => {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await api.get('/admin/metrics');
        setMetrics(response.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <ShellLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-44 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      </ShellLayout>
    );
  }

  return (
    <ShellLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-red-500/10 text-red-500 rounded-xl">
            <Shield size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold">Platform Control Center</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Analyze user telemetry, check database load, and track system stats.
            </p>
          </div>
        </div>

        {metrics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="glass p-6 rounded-2xl shadow">
              <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-semibold text-slate-400 uppercase">Total Accounts</span>
                <Users className="text-blue-500" size={18} />
              </div>
              <span className="text-3xl font-bold">{metrics.userCount}</span>
            </div>

            <div className="glass p-6 rounded-2xl shadow">
              <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-semibold text-slate-400 uppercase">Interviews Conducted</span>
                <Server className="text-purple-500" size={18} />
              </div>
              <span className="text-3xl font-bold">{metrics.interviewCount}</span>
            </div>

            <div className="glass p-6 rounded-2xl shadow">
              <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-semibold text-slate-400 uppercase">Resumes Evaluated</span>
                <Database className="text-indigo-500" size={18} />
              </div>
              <span className="text-3xl font-bold">{metrics.resumeCount}</span>
            </div>

            <div className="glass p-6 rounded-2xl shadow">
              <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-semibold text-slate-400 uppercase">Average Score</span>
                <TrendingUp className="text-emerald-500" size={18} />
              </div>
              <span className="text-3xl font-bold">{metrics.averageScore}%</span>
            </div>
          </div>
        )}
      </div>
    </ShellLayout>
  );
};

export default AdminPanel;
