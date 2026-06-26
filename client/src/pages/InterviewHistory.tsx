import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { Calendar, ChevronRight, Award, Plus } from 'lucide-react';

interface InterviewHistoryItem {
  _id: string;
  role: string;
  difficulty: string;
  techStack: string[];
  overallScore?: number;
  status: 'created' | 'completed';
  createdAt: string;
}

export const InterviewHistory: React.FC = () => {
  const [list, setList] = useState<InterviewHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/interviews');
        setList(response.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) {
    return (
      <ShellLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      </ShellLayout>
    );
  }

  return (
    <ShellLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold">Interview History</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Review your past AI interview runs and track score improvement.
            </p>
          </div>
          
          <Link
            to="/interviews/new"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-3 rounded-xl transition shadow flex items-center gap-2 text-sm"
          >
            <Plus size={16} /> New Assessment
          </Link>
        </div>

        {list.length === 0 ? (
          <div className="glass p-12 text-center rounded-3xl flex flex-col items-center">
            <Award className="text-slate-300 dark:text-slate-800 mb-4" size={64} />
            <h3 className="text-xl font-bold mb-2">No Assessments Completed Yet</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-6 text-sm">
              Launch your first dynamically customized interview using Gemini AI.
            </p>
            <Link 
              to="/interviews/new" 
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-lg transition"
            >
              Get Started
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {list.map(item => (
              <div 
                key={item._id}
                className="glass p-6 rounded-2xl shadow transition hover:scale-[1.01] flex items-center justify-between"
              >
                <div className="space-y-2">
                  <h3 className="text-lg font-bold">
                    {item.role} ({item.difficulty})
                  </h3>
                  
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                    
                    <div className="flex gap-1">
                      {item.techStack.slice(0, 3).map(tech => (
                        <span key={tech} className="bg-slate-200/50 dark:bg-slate-800/50 px-2 py-0.5 rounded text-[10px] font-semibold">
                          {tech}
                        </span>
                      ))}
                      {item.techStack.length > 3 && <span>+{item.techStack.length - 3}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {item.status === 'completed' ? (
                    <div className="text-right">
                      <span className="text-xl font-extrabold text-blue-600 dark:text-blue-400">
                        {item.overallScore}%
                      </span>
                      <span className="text-[10px] font-bold text-emerald-500 block uppercase">
                        Passed
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-full uppercase">
                      Incomplete
                    </span>
                  )}
                  
                  <Link 
                    to={item.status === 'completed' ? `/interviews/${item._id}/feedback` : `/interviews/${item._id}/session`}
                    className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 rounded-full transition"
                  >
                    <ChevronRight size={18} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ShellLayout>
  );
};

export default InterviewHistory;
