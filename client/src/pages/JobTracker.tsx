import React, { useEffect, useState } from 'react';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { ChevronRight, Plus, Trash } from 'lucide-react';

interface Job {
  _id: string;
  company: string;
  title: string;
  status: 'Applied' | 'OA' | 'Interview' | 'Rejected' | 'Offer';
  salaryRange?: string;
  notes?: string;
}

export const JobTracker: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  // New Job Input Modal/form fields
  const [company, setCompany] = useState('');
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<Job['status']>('Applied');
  const [salary, setSalary] = useState('');
  const [notes, setNotes] = useState('');

  const fetchJobs = async () => {
    try {
      const response = await api.get('/jobs');
      setJobs(response.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleAddJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company || !title) return;

    try {
      await api.post('/jobs', {
        company,
        title,
        status,
        salaryRange: salary,
        notes,
      });
      setCompany('');
      setTitle('');
      setSalary('');
      setNotes('');
      await fetchJobs();
    } catch (err) {
      alert('Failed to save job application.');
    }
  };

  const handleCycleStatus = async (job: Job) => {
    const statusCycle: Job['status'][] = ['Applied', 'OA', 'Interview', 'Rejected', 'Offer'];
    const nextIdx = (statusCycle.indexOf(job.status) + 1) % statusCycle.length;
    const nextStatus = statusCycle[nextIdx];

    try {
      await api.patch(`/jobs/${job._id}/status`, { status: nextStatus });
      await fetchJobs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/jobs/${id}`);
      await fetchJobs();
    } catch (err) {
      alert('Delete failed.');
    }
  };

  const columns: Job['status'][] = ['Applied', 'OA', 'Interview', 'Rejected', 'Offer'];

  if (loading) {
    return (
      <ShellLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      </ShellLayout>
    );
  }

  return (
    <ShellLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold">Job Application Board</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Track interview pipelines, offers, and tech assessments. Click card action prompts to
            cycle statuses.
          </p>
        </div>

        {/* Add Job Form */}
        <div className="glass p-6 rounded-2xl">
          <h3 className="font-bold mb-4 flex items-center gap-1.5">
            <Plus size={18} /> Add Application
          </h3>
          <form onSubmit={handleAddJob} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Company</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 focus:outline-none focus:border-blue-500 text-sm"
                placeholder="Google"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 focus:outline-none focus:border-blue-500 text-sm"
                placeholder="Frontend Engineer Intern"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">
                Pipeline State
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Job['status'])}
                className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 focus:outline-none focus:border-blue-500 text-sm"
              >
                {columns.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition text-sm shadow"
            >
              Add Track Item
            </button>
          </form>
        </div>

        {/* Kanban Board Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {columns.map((col) => {
            const colJobs = jobs.filter((j) => j.status === col);
            const badgeColors = {
              Applied: 'bg-blue-500/10 text-blue-600',
              OA: 'bg-purple-500/10 text-purple-600',
              Interview: 'bg-amber-500/10 text-amber-500',
              Rejected: 'bg-red-500/10 text-red-500',
              Offer: 'bg-emerald-500/10 text-emerald-600',
            };
            return (
              <div key={col} className="glass p-4 rounded-2xl flex flex-col gap-4 min-h-[300px]">
                <div className="flex justify-between items-center px-1">
                  <span className="font-bold text-sm">{col}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeColors[col]}`}
                  >
                    {colJobs.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1">
                  {colJobs.map((job) => (
                    <div
                      key={job._id}
                      className="bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 p-4 rounded-xl relative shadow-sm group"
                    >
                      <h4 className="font-bold text-sm line-clamp-1">{job.company}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {job.title}
                      </p>

                      <div className="flex gap-2 justify-end border-t border-slate-200 dark:border-slate-800 pt-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => handleCycleStatus(job)}
                          className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-blue-500"
                          title="Advance state"
                        >
                          <ChevronRight size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(job._id)}
                          className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-red-500"
                          title="Delete application"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ShellLayout>
  );
};

export default JobTracker;
