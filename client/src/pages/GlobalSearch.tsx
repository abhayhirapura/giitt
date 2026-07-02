import React, { useState } from 'react';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { Search, Briefcase, FileText, BookOpen, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const GlobalSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{
    jobs: any[];
    notes: any[];
    interviews: any[];
  }>({ jobs: [], notes: [], interviews: [] });
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);

    try {
      const response = await api.get(`/search?q=${encodeURIComponent(query)}`);
      setResults(response.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ShellLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold">Global Knowledge Search</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Query tracking applications, notes, mock interviews, and profiles.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:border-blue-500 transition text-sm"
              placeholder="Search companies, topics, stack keyword rules..."
              required
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 rounded-xl transition shadow"
          >
            Search
          </button>
        </form>

        {loading ? (
          <div className="animate-pulse space-y-3">
            <div className="h-16 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            <div className="h-16 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Jobs */}
            {results.jobs.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-400 flex items-center gap-1.5"><Briefcase size={16} /> Tracked Jobs</h3>
                <div className="space-y-2">
                  {results.jobs.map(j => (
                    <Link to="/jobs" key={j._id} className="glass p-4 rounded-xl flex justify-between items-center hover:scale-[1.005] transition">
                      <div>
                        <span className="font-bold text-sm block">{j.company}</span>
                        <span className="text-xs text-slate-500">{j.title} ({j.status})</span>
                      </div>
                      <ChevronRight size={16} />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {results.notes.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-400 flex items-center gap-1.5"><BookOpen size={16} /> Saved Notes</h3>
                <div className="space-y-2">
                  {results.notes.map(n => (
                    <Link to="/notes" key={n._id} className="glass p-4 rounded-xl flex justify-between items-center hover:scale-[1.005] transition">
                      <div>
                        <span className="font-bold text-sm block">{n.title}</span>
                        <span className="text-xs text-slate-500 line-clamp-1">{n.content}</span>
                      </div>
                      <ChevronRight size={16} />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Interviews */}
            {results.interviews.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-400 flex items-center gap-1.5"><FileText size={16} /> AI Mock Runs</h3>
                <div className="space-y-2">
                  {results.interviews.map(i => (
                    <Link to="/interviews" key={i._id} className="glass p-4 rounded-xl flex justify-between items-center hover:scale-[1.005] transition">
                      <div>
                        <span className="font-bold text-sm block">{i.role} ({i.difficulty})</span>
                        <span className="text-xs text-slate-500">Completed assessment score: {i.overallScore}%</span>
                      </div>
                      <ChevronRight size={16} />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ShellLayout>
  );
};

export default GlobalSearch;
