import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { Award, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import confetti from 'canvas-confetti';

interface QuestionDetails {
  question: string;
  userAnswer: string;
  score: number;
  feedback: string;
}

interface InterviewData {
  role: string;
  difficulty: string;
  overallScore: number;
  overallFeedback: string;
  questions: QuestionDetails[];
}

export const InterviewFeedback: React.FC = () => {
  const { id } = useParams();
  const [data, setData] = useState<InterviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const response = await api.get(`/interviews/${id}`);
        setData(response.data.data);

        // Trigger celebratory confetti if score is high
        if (response.data.data.overallScore >= 75) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeedback();
  }, [id]);

  if (loading) {
    return (
      <ShellLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      </ShellLayout>
    );
  }

  if (!data) {
    return (
      <ShellLayout>
        <div className="text-center text-red-500 py-10 font-bold">
          Feedback data not loaded correctly.
        </div>
      </ShellLayout>
    );
  }

  return (
    <ShellLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold">Interview Performance Report</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Review detailed criteria scores and Gemini AI feedback statements.
          </p>
        </div>

        {/* Hero Score Block */}
        <div className="glass p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 bg-gradient-to-r from-blue-500/10 via-blue-500/5 to-transparent border border-blue-500/20">
          <div className="space-y-4 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 bg-blue-500/10 text-blue-600 px-3 py-1 rounded-full text-xs font-bold border border-blue-500/20">
              <Award size={14} /> {data.role} ({data.difficulty})
            </div>
            <h2 className="text-2xl font-bold">Assessment Verdict</h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {data.overallFeedback}
            </p>
          </div>

          <div className="flex flex-col items-center shrink-0">
            <div className="h-28 w-28 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30">
              <div className="text-center">
                <span className="text-4xl font-extrabold">{data.overallScore}</span>
                <span className="text-xs block font-medium opacity-80">OVERALL</span>
              </div>
            </div>
          </div>
        </div>

        {/* Breakdown Accordion */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold">Detailed Question Analysis</h3>

          <div className="space-y-3">
            {data.questions.map((q, idx) => {
              const isExpanded = expandedIndex === idx;
              return (
                <div key={idx} className="glass rounded-2xl overflow-hidden shadow">
                  <button
                    type="button"
                    onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                    className="w-full flex items-center justify-between p-6 text-left"
                  >
                    <div className="flex items-center gap-4">
                      <span className="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-lg flex items-center justify-center font-bold text-sm shrink-0">
                        {idx + 1}
                      </span>
                      <p className="font-bold truncate max-w-[400px] md:max-w-[550px]">
                        {q.question}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${q.score >= 8 ? 'bg-emerald-500/10 text-emerald-600' : q.score >= 5 ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'}`}
                      >
                        {q.score} / 10
                      </span>
                      {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-100/30 dark:bg-slate-900/30 space-y-4">
                      <div>
                        <span className="text-xs font-semibold text-slate-400 block mb-1">
                          YOUR ANSWER
                        </span>
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                          {q.userAnswer || 'Skipped.'}
                        </p>
                      </div>

                      <div className="flex gap-3 bg-blue-500/5 border border-blue-500/10 rounded-xl p-4">
                        <Sparkles className="text-blue-500 shrink-0" size={16} />
                        <div>
                          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 block mb-1">
                            AI FEEDBACK
                          </span>
                          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {q.feedback}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <Link
            to="/interviews/new"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl transition"
          >
            Start New Assessment
          </Link>
          <Link
            to="/dashboard"
            className="glass hover:bg-slate-200/50 dark:hover:bg-slate-800/50 font-semibold px-6 py-3 rounded-xl transition"
          >
            Go Dashboard
          </Link>
        </div>
      </div>
    </ShellLayout>
  );
};

export default InterviewFeedback;
