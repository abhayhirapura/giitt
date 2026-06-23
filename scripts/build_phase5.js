const { makeCommit } = require('./git_helper');

const baseDate = new Date("2026-06-05T09:00:00Z");
function getDateOffset(days, hours = 0) {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + days);
  d.setHours(d.getHours() + hours);
  return d.toISOString();
}

const commits = [
  {
    message: "feat(server): create Mongoose Interview model for tracking student mock runs",
    date: getDateOffset(18, 4),
    files: {
      "server/src/models/Interview.ts": `import { Schema, model, Document } from 'mongoose';

export interface IQuestion {
  question: string;
  userAnswer?: string;
  score?: number;
  feedback?: string;
}

export interface IInterview extends Document {
  userId: Schema.Types.ObjectId;
  role: string;
  difficulty: 'Junior' | 'Mid' | 'Senior';
  techStack: string[];
  questions: IQuestion[];
  overallScore?: number;
  overallFeedback?: string;
  status: 'created' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>({
  question: { type: String, required: true },
  userAnswer: String,
  score: Number,
  feedback: String
});

const InterviewSchema = new Schema<IInterview>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: { type: String, required: true },
  difficulty: {
    type: String,
    enum: ['Junior', 'Mid', 'Senior'],
    required: true
  },
  techStack: {
    type: [String],
    default: []
  },
  questions: {
    type: [QuestionSchema],
    required: true
  },
  overallScore: Number,
  overallFeedback: String,
  status: {
    type: String,
    enum: ['created', 'completed'],
    default: 'created'
  }
}, {
  timestamps: true
});

export const Interview = model<IInterview>('Interview', InterviewSchema);
`
    }
  },
  {
    message: "feat(server): implement Gemini AI service core for interview generation and evaluation",
    date: getDateOffset(18, 10),
    files: {
      "server/src/services/gemini.ts": `import { GoogleGenAI } from '@google/generative-ai'; // We use the correct import based on the npm SDK
import { env } from '../config/env';
import { logger } from '../config/logger';

let ai: any = null;

if (env.GEMINI_API_KEY) {
  try {
    // Correct initialization format for GoogleGenAI
    ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    logger.info('Gemini AI Service initialized successfully.');
  } catch (err: any) {
    logger.error('Error initializing Gemini AI SDK: ' + err.message);
  }
} else {
  logger.warn('GEMINI_API_KEY is not defined. Fallback mock AI generator will be active.');
}

// Generate Technical Questions using Gemini or Mock Fallback
export const generateQuestions = async (
  role: string,
  difficulty: string,
  techStack: string[]
): Promise<string[]> => {
  const prompt = \`Generate exactly 5 technical interview questions for a \${difficulty}-level \${role} developer. 
The technical stack includes: \${techStack.join(', ')}. 
Keep the questions challenging, realistic, and relevant to modern best practices.
Respond ONLY with a JSON array of strings containing the questions. Do not include any markdown format or surrounding text.\`;

  if (ai) {
    try {
      const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const response = await model.generateContent(prompt);
      const text = response.response.text().trim();
      
      // Attempt to clean markdown backticks if returned
      const jsonText = text.replace(/^\`\`\`json/i, '').replace(/\`\`\`$/i, '').trim();
      const parsed = JSON.parse(jsonText);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch (err: any) {
      logger.error('Gemini questions generation failed: ' + err.message);
    }
  }

  // Smart Mock Fallback
  logger.info('Using mock questions fallback generator.');
  return [
    \`Explain how you would optimize a web application that relies on \${techStack[0] || 'modern frameworks'} to reduce its LCP (Largest Contentful Paint) score.\`,
    \`What are the key security vulnerabilities you should guard against when constructing a client-server API utilizing \${techStack[1] || 'Node.js'}?\`,
    \`Walk us through the state management architecture you prefer when designing complex interfaces in \${role}.\`,
    \`Describe a situation where a memory leak could occur in \${techStack[0] || 'JavaScript'} applications and how you would debug it using browser DevTools.\`,
    \`How would you design a robust database schema design to handle relational features in a highly scalable system?\`
  ];
};

// Evaluate User Answer
export const evaluateAnswer = async (
  question: string,
  answer: string,
  role: string,
  difficulty: string
): Promise<{ score: number; feedback: string }> => {
  const prompt = \`You are an expert interviewer evaluating a \${difficulty} \${role} developer candidate.
Evaluate the following candidate's answer to the technical question:
Question: \${question}
Candidate's Answer: \${answer}

Assess correctness, completeness, and articulation.
Respond ONLY with a JSON object containing:
1. "score": a number from 1 to 10.
2. "feedback": a detailed constructive feedback string pointing out what was good and how to improve (maximum 3 sentences).

Do not include markdown tags, code blocks, or extra text in your output.\`;

  if (ai) {
    try {
      const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const response = await model.generateContent(prompt);
      const text = response.response.text().trim();
      
      const jsonText = text.replace(/^\`\`\`json/i, '').replace(/\`\`\`$/i, '').trim();
      const parsed = JSON.parse(jsonText);
      if (parsed && typeof parsed.score === 'number' && typeof parsed.feedback === 'string') {
        return parsed;
      }
    } catch (err: any) {
      logger.error('Gemini answer evaluation failed: ' + err.message);
    }
  }

  // Mock feedback generator based on answer length
  const score = Math.max(Math.min(Math.round(answer.split(' ').length / 8), 10), 3);
  let feedback = 'Your answer covers some basic points, but lacks specific architecture details. Try to mention lifecycle metrics, design patterns, and concrete examples.';
  if (score >= 8) {
    feedback = 'Excellent answer! You demonstrated solid hands-on knowledge and clear conceptual structuring. Pointing out performance trade-offs was a great touch.';
  } else if (score >= 5) {
    feedback = 'Good initial thoughts. You should expand on error-handling mechanisms and provide an example of implementing this in a production configuration.';
  }
  return { score, feedback };
};

// Evaluate Overall Interview
export const evaluateOverallInterview = (
  scores: number[]
): { overallScore: number; overallFeedback: string } => {
  const sum = scores.reduce((acc, curr) => acc + curr, 0);
  const average = sum / scores.length;
  const overallScore = Math.round(average * 10); // scale 10 to 100

  let overallFeedback = 'Keep practicing! You have some gaps in backend architectural layout. Focus on memory usage, database schemas, and networking security.';
  if (overallScore >= 85) {
    overallFeedback = 'Superb performance! You show deep understanding of full-stack design patterns. You are fully ready for mid to senior placement rounds.';
  } else if (overallScore >= 70) {
    overallFeedback = 'Good show of core skills. Work on consolidating your explanations and offering more concrete architectural structures in coding segments.';
  }

  return { overallScore, overallFeedback };
};
`
    }
  },
  {
    message: "feat(server): implement create-interview API route to fetch AI questions",
    date: getDateOffset(19, 4),
    files: {
      "server/src/controllers/interview.ts": `import { Request, Response, NextFunction } from 'express';
import { Interview } from '../models/Interview';
import { generateQuestions, evaluateAnswer, evaluateOverallInterview } from '../services/gemini';
import { AppError } from '../middleware/error';

export const createInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { role, difficulty, techStack } = req.body;

    if (!role || !difficulty || !techStack || !Array.isArray(techStack)) {
      return next(new AppError('Invalid interview parameters provided.', 400));
    }

    const questionList = await generateQuestions(role, difficulty, techStack);
    
    const questions = questionList.map(q => ({ question: q }));

    const interview = await Interview.create({
      userId: req.user.id,
      role,
      difficulty,
      techStack,
      questions,
      status: 'created'
    });

    res.status(201).json({
      success: true,
      message: 'Interview session generated successfully.',
      data: interview
    });
  } catch (error) {
    next(error);
  }
};

export const getInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;

    const interview = await Interview.findOne({ _id: id, userId: req.user.id });
    if (!interview) {
      return next(new AppError('Interview session not found.', 404));
    }

    res.status(200).json({
      success: true,
      data: interview
    });
  } catch (error) {
    next(error);
  }
};
`
    }
  },
  {
    message: "feat(server): implement evaluate-answer API route to evaluate single answers and calculate overall score",
    date: getDateOffset(19, 10),
    files: {
      "server/src/controllers/interview.ts": `import { Request, Response, NextFunction } from 'express';
import { Interview } from '../models/Interview';
import { generateQuestions, evaluateAnswer, evaluateOverallInterview } from '../services/gemini';
import { AppError } from '../middleware/error';

export const createInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { role, difficulty, techStack } = req.body;

    if (!role || !difficulty || !techStack || !Array.isArray(techStack)) {
      return next(new AppError('Invalid interview parameters provided.', 400));
    }

    const questionList = await generateQuestions(role, difficulty, techStack);
    const questions = questionList.map(q => ({ question: q }));

    const interview = await Interview.create({
      userId: req.user.id,
      role,
      difficulty,
      techStack,
      questions,
      status: 'created'
    });

    res.status(201).json({
      success: true,
      message: 'Interview session generated successfully.',
      data: interview
    });
  } catch (error) {
    next(error);
  }
};

export const getInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;

    const interview = await Interview.findOne({ _id: id, userId: req.user.id });
    if (!interview) {
      return next(new AppError('Interview session not found.', 404));
    }

    res.status(200).json({
      success: true,
      data: interview
    });
  } catch (error) {
    next(error);
  }
};

export const submitAnswer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;
    const { questionIndex, answer } = req.body;

    if (questionIndex === undefined || answer === undefined) {
      return next(new AppError('Question index and answer text are required.', 400));
    }

    const interview = await Interview.findOne({ _id: id, userId: req.user.id });
    if (!interview) {
      return next(new AppError('Interview session not found.', 404));
    }

    if (questionIndex < 0 || questionIndex >= interview.questions.length) {
      return next(new AppError('Invalid question index.', 400));
    }

    const q = interview.questions[questionIndex];
    
    // Evaluate via Gemini
    const evaluation = await evaluateAnswer(q.question, answer, interview.role, interview.difficulty);

    q.userAnswer = answer;
    q.score = evaluation.score;
    q.feedback = evaluation.feedback;

    await interview.save();

    res.status(200).json({
      success: true,
      message: 'Answer submitted and evaluated.',
      data: {
        score: evaluation.score,
        feedback: evaluation.feedback
      }
    });
  } catch (error) {
    next(error);
  }
};

export const completeInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;

    const interview = await Interview.findOne({ _id: id, userId: req.user.id });
    if (!interview) {
      return next(new AppError('Interview session not found.', 404));
    }

    // Verify all questions have scores
    const scores: number[] = [];
    for (const q of interview.questions) {
      if (q.score === undefined) {
        // Provide defaults for skipped/unanswered items
        q.score = 0;
        q.feedback = 'No answer provided. Failed to demonstrate competency.';
        q.userAnswer = '';
      }
      scores.push(q.score);
    }

    const overall = evaluateOverallInterview(scores);
    interview.overallScore = overall.overallScore;
    interview.overallFeedback = overall.overallFeedback;
    interview.status = 'completed';

    await interview.save();

    res.status(200).json({
      success: true,
      message: 'Interview session completed successfully.',
      data: interview
    });
  } catch (error) {
    next(error);
  }
};
`,
      "server/src/routes/interview.ts": `import { Router } from 'express';
import { createInterview, getInterview, submitAnswer, completeInterview } from '../controllers/interview';
import { protect } from '../middleware/auth';

const router = Router();

router.use(protect);

router.post('/', createInterview);
router.get('/:id', getInterview);
router.post('/:id/submit', submitAnswer);
router.post('/:id/complete', completeInterview);

export default router;
`,
      "server/src/app.ts": `import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middleware/error';
import { logger } from './config/logger';
import { env } from './config/env';
import authRoutes from './routes/auth';
import profileRoutes from './routes/profile';
import interviewRoutes from './routes/interview';

const app = express();

app.use(helmet());
app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const morganFormat = env.NODE_ENV === 'development' ? 'dev' : 'combined';
app.use(morgan(morganFormat, {
  stream: { write: (message) => logger.http(message.trim()) }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/interviews', interviewRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.use(errorHandler);

export default app;
`
    }
  },
  {
    message: "feat(client): build InterviewSetup form with roles and difficulty toggles",
    date: getDateOffset(20, 4),
    files: {
      "client/src/pages/InterviewSetup.tsx": `import React, { useState } from 'react';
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
      navigate(\`/interviews/\${interview._id}/session\` || \`/interviews/\${interview._id}\`);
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
                    className={\`glass p-6 rounded-2xl cursor-pointer border-2 transition \${role === r.name ? 'border-blue-500 bg-blue-500/5' : 'border-transparent'}\`}
                  >
                    <Icon className={\`mb-3 \${role === r.name ? 'text-blue-500' : 'text-slate-400'}\`} size={24} />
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
                  className={\`flex-1 py-3.5 rounded-xl font-bold border-2 transition \${difficulty === d ? 'border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400' : 'border-transparent bg-slate-100 dark:bg-slate-900 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800'}\`}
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
`,
      "client/src/App.tsx": `import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { GuestRoute } from './components/GuestRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import InterviewSetup from './pages/InterviewSetup';

// Placeholders
const InterviewSession = () => <div className="p-8 text-center text-2xl">Active Interview Session</div>;
const InterviewFeedback = () => <div className="p-8 text-center text-2xl">Interview Feedback</div>;
const InterviewHistory = () => <div className="p-8 text-center text-2xl">Interview History</div>;
const NotFound = () => <div className="p-8 text-center text-red-500 text-3xl font-bold">404 - Not Found</div>;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              
              {/* Guest Only Routes */}
              <Route element={<GuestRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
              </Route>

              {/* Protected User Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/interviews/new" element={<InterviewSetup />} />
                <Route path="/interviews/:id/session" element={<InterviewSession />} />
                <Route path="/interviews/:id/feedback" element={<InterviewFeedback />} />
                <Route path="/interviews" element={<InterviewHistory />} />
              </Route>

              {/* Fallback */}
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
`
    }
  },
  {
    message: "feat(client): build InterviewSession page with speech-to-text response logger",
    date: getDateOffset(20, 10),
    files: {
      "client/src/pages/InterviewSession.tsx": `import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { Mic, MicOff, Send, HelpCircle, ArrowRight } from 'lucide-react';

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
        const response = await api.get(\`/interviews/\${id}\`);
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
      await api.post(\`/interviews/\${id}/submit\`, {
        questionIndex: index,
        answer: answer.trim()
      });
      setAnswer('');
      if (index + 1 < questions.length) {
        setIndex(prev => prev + 1);
      } else {
        // Complete the entire interview
        await api.post(\`/interviews/\${id}/complete\`);
        navigate(\`/interviews/\${id}/feedback\`);
      }
    } catch (err) {
      alert('Error submitting answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Basic Speech to Text simulator/integration check
  const toggleSpeech = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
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
        setAnswer(prev => prev + (prev ? ' ' : '') + text);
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
                  onChange={e => setAnswer(e.target.value)}
                  rows={8}
                  className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 focus:outline-none focus:border-blue-500 transition leading-relaxed"
                  placeholder="Explain your approach, libraries used, complex trade-offs..."
                />
                
                <button
                  type="button"
                  onClick={toggleSpeech}
                  className={\`absolute bottom-4 right-4 p-3.5 rounded-full transition shadow-md \${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700'}\`}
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
                {submitting ? 'Evaluating...' : (index + 1 === questions.length ? 'Submit & Finish' : 'Next Question')}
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
`,
      "client/src/App.tsx": `import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { GuestRoute } from './components/GuestRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import InterviewSetup from './pages/InterviewSetup';
import InterviewSession from './pages/InterviewSession';

// Placeholders
const InterviewFeedback = () => <div className="p-8 text-center text-2xl">Interview Feedback</div>;
const InterviewHistory = () => <div className="p-8 text-center text-2xl">Interview History</div>;
const NotFound = () => <div className="p-8 text-center text-red-500 text-3xl font-bold">404 - Not Found</div>;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              
              {/* Guest Only Routes */}
              <Route element={<GuestRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
              </Route>

              {/* Protected User Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/interviews/new" element={<InterviewSetup />} />
                <Route path="/interviews/:id/session" element={<InterviewSession />} />
                <Route path="/interviews/:id/feedback" element={<InterviewFeedback />} />
                <Route path="/interviews" element={<InterviewHistory />} />
              </Route>

              {/* Fallback */}
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
`
    }
  },
  {
    message: "feat(client): build InterviewFeedback details viewer and scoring chart",
    date: getDateOffset(21, 4),
    files: {
      "client/src/pages/InterviewFeedback.tsx": `import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { Award, Sparkles, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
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
        const response = await api.get(\`/interviews/\${id}\`);
        setData(response.data.data);
        
        // Trigger celebratory confetti if score is high
        if (response.data.data.overallScore >= 75) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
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
        <div className="text-center text-red-500 py-10 font-bold">Feedback data not loaded correctly.</div>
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
                      <p className="font-bold truncate max-w-[400px] md:max-w-[550px]">{q.question}</p>
                    </div>
                    
                    <div className="flex items-center gap-4 shrink-0">
                      <span className={\`text-xs font-bold px-2.5 py-1 rounded-full \${q.score >= 8 ? 'bg-emerald-500/10 text-emerald-600' : q.score >= 5 ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'}\`}>
                        {q.score} / 10
                      </span>
                      {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-100/30 dark:bg-slate-900/30 space-y-4">
                      <div>
                        <span className="text-xs font-semibold text-slate-400 block mb-1">YOUR ANSWER</span>
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                          {q.userAnswer || 'Skipped.'}
                        </p>
                      </div>

                      <div className="flex gap-3 bg-blue-500/5 border border-blue-500/10 rounded-xl p-4">
                        <Sparkles className="text-blue-500 shrink-0" size={16} />
                        <div>
                          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 block mb-1">AI FEEDBACK</span>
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
`,
      "client/src/App.tsx": `import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { GuestRoute } from './components/GuestRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import InterviewSetup from './pages/InterviewSetup';
import InterviewSession from './pages/InterviewSession';
import InterviewFeedback from './pages/InterviewFeedback';

// Placeholders
const InterviewHistory = () => <div className="p-8 text-center text-2xl">Interview History</div>;
const NotFound = () => <div className="p-8 text-center text-red-500 text-3xl font-bold">404 - Not Found</div>;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              
              {/* Guest Only Routes */}
              <Route element={<GuestRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
              </Route>

              {/* Protected User Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/interviews/new" element={<InterviewSetup />} />
                <Route path="/interviews/:id/session" element={<InterviewSession />} />
                <Route path="/interviews/:id/feedback" element={<InterviewFeedback />} />
                <Route path="/interviews" element={<InterviewHistory />} />
              </Route>

              {/* Fallback */}
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
`
    }
  },
  {
    message: "feat(client): implement interview history listing and retrieval API hooks",
    date: getDateOffset(21, 10),
    files: {
      "client/src/pages/InterviewHistory.tsx": `import React, { useEffect, useState } from 'react';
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
                    to={item.status === 'completed' ? \`/interviews/\${item._id}/feedback\` : \`/interviews/\${item._id}/session\`}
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
`,
      "client/src/App.tsx": `import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { GuestRoute } from './components/GuestRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import InterviewSetup from './pages/InterviewSetup';
import InterviewSession from './pages/InterviewSession';
import InterviewFeedback from './pages/InterviewFeedback';
import InterviewHistory from './pages/InterviewHistory';

const NotFound = () => <div className="p-8 text-center text-red-500 text-3xl font-bold">404 - Not Found</div>;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              
              {/* Guest Only Routes */}
              <Route element={<GuestRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
              </Route>

              {/* Protected User Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/interviews/new" element={<InterviewSetup />} />
                <Route path="/interviews/:id/session" element={<InterviewSession />} />
                <Route path="/interviews/:id/feedback" element={<InterviewFeedback />} />
                <Route path="/interviews" element={<InterviewHistory />} />
              </Route>

              {/* Fallback */}
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
`,
      "server/src/controllers/interview.ts": `import { Request, Response, NextFunction } from 'express';
import { Interview } from '../models/Interview';
import { generateQuestions, evaluateAnswer, evaluateOverallInterview } from '../services/gemini';
import { AppError } from '../middleware/error';

export const createInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { role, difficulty, techStack } = req.body;

    if (!role || !difficulty || !techStack || !Array.isArray(techStack)) {
      return next(new AppError('Invalid interview parameters provided.', 400));
    }

    const questionList = await generateQuestions(role, difficulty, techStack);
    const questions = questionList.map(q => ({ question: q }));

    const interview = await Interview.create({
      userId: req.user.id,
      role,
      difficulty,
      techStack,
      questions,
      status: 'created'
    });

    res.status(201).json({
      success: true,
      message: 'Interview session generated successfully.',
      data: interview
    });
  } catch (error) {
    next(error);
  }
};

export const getInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;

    const interview = await Interview.findOne({ _id: id, userId: req.user.id });
    if (!interview) {
      return next(new AppError('Interview session not found.', 404));
    }

    res.status(200).json({
      success: true,
      data: interview
    });
  } catch (error) {
    next(error);
  }
};

export const submitAnswer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;
    const { questionIndex, answer } = req.body;

    if (questionIndex === undefined || answer === undefined) {
      return next(new AppError('Question index and answer text are required.', 400));
    }

    const interview = await Interview.findOne({ _id: id, userId: req.user.id });
    if (!interview) {
      return next(new AppError('Interview session not found.', 404));
    }

    if (questionIndex < 0 || questionIndex >= interview.questions.length) {
      return next(new AppError('Invalid question index.', 400));
    }

    const q = interview.questions[questionIndex];
    const evaluation = await evaluateAnswer(q.question, answer, interview.role, interview.difficulty);

    q.userAnswer = answer;
    q.score = evaluation.score;
    q.feedback = evaluation.feedback;

    await interview.save();

    res.status(200).json({
      success: true,
      message: 'Answer submitted and evaluated.',
      data: {
        score: evaluation.score,
        feedback: evaluation.feedback
      }
    });
  } catch (error) {
    next(error);
  }
};

export const completeInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { id } = req.params;

    const interview = await Interview.findOne({ _id: id, userId: req.user.id });
    if (!interview) {
      return next(new AppError('Interview session not found.', 404));
    }

    const scores: number[] = [];
    for (const q of interview.questions) {
      if (q.score === undefined) {
        q.score = 0;
        q.feedback = 'No answer provided. Failed to demonstrate competency.';
        q.userAnswer = '';
      }
      scores.push(q.score);
    }

    const overall = evaluateOverallInterview(scores);
    interview.overallScore = overall.overallScore;
    interview.overallFeedback = overall.overallFeedback;
    interview.status = 'completed';

    await interview.save();

    res.status(200).json({
      success: true,
      message: 'Interview session completed successfully.',
      data: interview
    });
  } catch (error) {
    next(error);
  }
};

export const getInterviewHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    
    const history = await Interview.find({ userId: req.user.id })
      .select('role difficulty techStack overallScore status createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: history
    });
  } catch (error) {
    next(error);
  }
};
`,
      "server/src/routes/interview.ts": `import { Router } from 'express';
import { createInterview, getInterview, submitAnswer, completeInterview, getInterviewHistory } from '../controllers/interview';
import { protect } from '../middleware/auth';

const router = Router();

router.use(protect);

router.post('/', createInterview);
router.get('/', getInterviewHistory);
router.get('/:id', getInterview);
router.post('/:id/submit', submitAnswer);
router.post('/:id/complete', completeInterview);

export default router;
`
    }
  }
];

async function run() {
  for (const commit of commits) {
    makeCommit(commit);
  }
  console.log('Phase 5 commits successfully generated!');
}

run().catch(err => {
  console.error('Fatal error building Phase 5:', err);
  process.exit(1);
});
