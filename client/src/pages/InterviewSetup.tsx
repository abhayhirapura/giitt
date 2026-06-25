import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { Sparkles, Code, Server, Laptop } from 'lucide-react';

export const InterviewSetup: React.FC = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState('Frontend');
  const [difficulty, setDifficulty] = useState<'Junior' | 'Mid' | 'Senior'>('Junior');
  const [techInput, setTechInput] = useState('');
  const [techStack, setTechStack] = useState<string[]>(['React', 'TypeScript', 'Tailwind']);
  const [loading, setLoading] = useState(false);

  const addTech = () => {
    if (techInput.trim() && !techStack.includes(techInput.trim())) {
      setTechStack(prev => [...prev, techInput.trim()]);
      setTechInput('');
    }
  };

  const removeTech = (tech: string) => {
    setTechStack(prev => prev.filter(t => t !== tech));
  };

  const handleStart = async () => {
    setLoading(true);
    try {
      const response = await api.post('/interviews', { role, difficulty, techStack });
      const interview = response.data.data;
      navigate(`/interviews/${interview._id}/session` || `/interviews/${interview._id}`);
    } catch (err) {
      alert('Failed to initialize AI interview. Please configure your key or try again.');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { name: 'Frontend', icon: Laptop, desc: 'React, Vue, JS, client engineering' },
    { name: 'Backend', icon: Server, desc: 'Node.js, databases, security, caching' },
    { name: 'Full Stack', icon: Code, desc: 'End to end engineering & architecture' },
  ];

  return (
    <ShellLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold">Generate AI Mock Interview</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Choose your target criteria. Gemini AI will dynamically generate customized technical questions.
          </p>
        </div>

        <div className="space-y-8">
          {/* Select Role */}
          <div>
            <label className="block text-sm font-semibold mb-4">Select Target Role</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {roles.map(r => {
                const Icon = r.icon;
                return (
                  <div
                    key={r.name}
                    onClick={() => setRole(r.name)}
                    className={`glass p-6 rounded-2xl cursor-pointer border-2 transition ${role === r.name ? 'border-blue-500 bg-blue-500/5' : 'border-transparent'}`}
                  >
                    <Icon className={`mb-3 ${role === r.name ? 'text-blue-500' : 'text-slate-400'}`} size={24} />
                    <h3 className="font-bold">{r.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">{r.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-sm font-semibold mb-4">Select Target Seniority</label>
            <div className="flex gap-4">
              {(['Junior', 'Mid', 'Senior'] as const).map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`flex-1 py-3.5 rounded-xl font-bold border-2 transition ${difficulty === d ? 'border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400' : 'border-transparent bg-slate-100 dark:bg-slate-900 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800'}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Tech stack */}
          <div>
            <label className="block text-sm font-semibold mb-2">Technology Tags</label>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={techInput}
                onChange={e => setTechInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTech())}
                className="flex-1 bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
                placeholder="Add technology tags..."
              />
              <button 
                type="button" 
                onClick={addTech}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 rounded-xl transition"
              >
                Add
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {techStack.map(tech => (
                <span key={tech} className="inline-flex items-center gap-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 px-3.5 py-1.5 rounded-full text-xs font-semibold">
                  {tech}
                  <button type="button" onClick={() => removeTech(tech)} className="hover:text-red-500 font-bold">&times;</button>
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleStart}
            disabled={loading || techStack.length === 0}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-xl transition shadow-lg shadow-blue-600/30 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Sparkles size={20} />
            {loading ? 'Generating Mock Environment...' : 'Begin AI Assessment'}
          </button>
        </div>
      </div>
    </ShellLayout>
  );
};

export default InterviewSetup;
