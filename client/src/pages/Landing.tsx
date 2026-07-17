import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sparkles, Code, FileText, Moon, Sun } from 'lucide-react';

export const Landing: React.FC = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-50 via-slate-100 to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Navigation */}
      <header className="fixed top-0 w-full z-50 glass-nav h-16 flex items-center justify-between px-6 md:px-12">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/50">
            A
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
            AI Prep
          </span>
        </div>

        <div className="flex items-center gap-6">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition"
          >
            {theme === 'dark' ? (
              <Sun size={20} className="text-yellow-400" />
            ) : (
              <Moon size={20} className="text-slate-600" />
            )}
          </button>
          {user ? (
            <Link
              to="/dashboard"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2 rounded-lg transition shadow-md shadow-blue-600/30"
            >
              Dashboard
            </Link>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="hover:text-blue-600 font-medium transition">
                Sign In
              </Link>
              <Link
                to="/register"
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2 rounded-lg transition shadow-md shadow-blue-600/30"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="pt-32 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/20 px-4 py-1.5 rounded-full text-sm font-medium mb-8">
          <Sparkles size={16} /> Powered by Gemini AI
        </div>

        <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight max-w-4xl mb-6 leading-tight">
          Supercharge Your Technical{' '}
          <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
            Interview Prep
          </span>
        </h1>

        <p className="text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mb-10 leading-relaxed">
          Master behavioral and coding interviews with real-time AI feedback, track your progress
          across LeetCode, analyze your resume ATS score, and track job offers in one unified
          platform.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mb-20 justify-center">
          <Link
            to={user ? '/dashboard' : '/register'}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-xl transition shadow-lg shadow-blue-600/30"
          >
            Start Preparing Free
          </Link>
          <a
            href="#features"
            className="glass hover:bg-slate-200/50 dark:hover:bg-slate-800/50 font-semibold px-8 py-4 rounded-xl transition"
          >
            Learn More
          </a>
        </div>

        {/* Feature Grid */}
        <section id="features" className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-left">
          {/* Card 1 */}
          <div className="glass p-8 rounded-2xl shadow-xl transition hover:-translate-y-1">
            <div className="h-12 w-12 bg-blue-500/10 dark:bg-blue-500/20 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 mb-6">
              <Sparkles size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3">AI Mock Interviews</h3>
            <p className="text-slate-500 dark:text-slate-400">
              Generate role-specific mock interviews. Receive detailed verbal evaluation, body
              language check, and target scores based on custom tech stacks.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass p-8 rounded-2xl shadow-xl transition hover:-translate-y-1">
            <div className="h-12 w-12 bg-indigo-500/10 dark:bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-6">
              <FileText size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3">ATS Resume Optimizer</h3>
            <p className="text-slate-500 dark:text-slate-400">
              Upload your resume and get immediate ATS feedback. Identify resume keyword gaps,
              structural issues, and get direct tips to pass hiring screens.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass p-8 rounded-2xl shadow-xl transition hover:-translate-y-1">
            <div className="h-12 w-12 bg-emerald-500/10 dark:bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-6">
              <Code size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3">Coding Trackers</h3>
            <p className="text-slate-500 dark:text-slate-400">
              Connect your LeetCode, Codeforces, and GeeksForGeeks profiles. Visualize solve
              counters, difficulty metrics, and maintain a daily practice heatmap.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 text-center text-sm text-slate-500">
        <p>&copy; 2026 AI Interview Prep Platform. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Landing;
