import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { Mic, MicOff, HelpCircle, ArrowRight } from 'lucide-react';

interface Question {
  question: string;
  _id: string;
}

export const InterviewSession: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const response = await api.get(`/interviews/${id}`);
        setQuestions(response.data.data.questions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchInterview();
  }, [id]);

  const handleSubmitAnswer = async () => {
    if (!answer.trim() || submitting) return;
    setSubmitting(true);
    try {
      await api.post(`/interviews/${id}/submit`, {
        questionIndex: index,
        answer: answer.trim(),
      });
      setAnswer('');
      if (index + 1 < questions.length) {
        setIndex((prev) => prev + 1);
      } else {
        // Complete the entire interview
        await api.post(`/interviews/${id}/complete`);
        navigate(`/interviews/${id}/feedback`);
      }
    } catch (err) {
      alert('Error submitting answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Basic Speech to Text simulator/integration check
  const toggleSpeech = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please use Google Chrome.');
      return;
    }

    if (isListening) {
      setIsListening(false);
    } else {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => setIsListening(true);
      rec.onend = () => setIsListening(false);
      rec.onresult = (e: any) => {
        const text = e.results[0][0].transcript;
        setAnswer((prev) => prev + (prev ? ' ' : '') + text);
      };
      rec.start();
    }
  };

  if (loading) {
    return (
      <ShellLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      </ShellLayout>
    );
  }

  const currentQ = questions[index];

  return (
    <ShellLayout>
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <span className="text-sm font-semibold text-slate-400">
            QUESTION {index + 1} OF {questions.length}
          </span>
          <div className="flex items-center gap-1.5 text-red-500 font-semibold text-sm">
            <span className="h-2.5 w-2.5 bg-red-500 rounded-full animate-ping" />
            LIVE ASSESSMENT
          </div>
        </div>

        {currentQ && (
          <div className="space-y-6">
            <div className="glass p-8 rounded-3xl shadow-xl flex gap-4">
              <div className="h-10 w-10 bg-blue-500/10 text-blue-600 rounded-full flex items-center justify-center shrink-0">
                <HelpCircle size={20} />
              </div>
              <p className="text-xl font-bold leading-relaxed">{currentQ.question}</p>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Your Answer</label>
              <div className="relative">
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  rows={8}
                  className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 focus:outline-none focus:border-blue-500 transition leading-relaxed"
                  placeholder="Explain your approach, libraries used, complex trade-offs..."
                />

                <button
                  type="button"
                  onClick={toggleSpeech}
                  className={`absolute bottom-4 right-4 p-3.5 rounded-full transition shadow-md ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700'}`}
                  title={isListening ? 'Stop Listening' : 'Speak Answer (Speech to Text)'}
                >
                  {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={submitting || !answer.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3.5 rounded-xl transition shadow-lg shadow-blue-600/30 disabled:opacity-50 flex items-center gap-2"
              >
                {submitting
                  ? 'Evaluating...'
                  : index + 1 === questions.length
                    ? 'Submit & Finish'
                    : 'Next Question'}
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </ShellLayout>
  );
};

export default InterviewSession;
