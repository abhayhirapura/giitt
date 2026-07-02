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
    message: "feat(server): implement search controller for global fuzzy queries",
    date: getDateOffset(27, 4),
    files: {
      "server/src/controllers/search.ts": `import { Request, Response, NextFunction } from 'express';
import { Job } from '../models/Job';
import { Note } from '../models/Note';
import { Interview } from '../models/Interview';
import { AppError } from '../middleware/error';

export const globalSearch = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    const { q } = req.query;

    if (!q || typeof q !== 'string') {
      res.status(200).json({
        success: true,
        data: { jobs: [], notes: [], interviews: [] }
      });
      return;
    }

    const regex = new RegExp(q, 'i');

    const jobs = await Job.find({ userId: req.user.id, $or: [{ company: regex }, { title: regex }] });
    const notes = await Note.find({ userId: req.user.id, $or: [{ title: regex }, { content: regex }] });
    const interviews = await Interview.find({ userId: req.user.id, role: regex });

    res.status(200).json({
      success: true,
      data: { jobs, notes, interviews }
    });
  } catch (error) {
    next(error);
  }
};
`,
      "server/src/routes/search.ts": `import { Router } from 'express';
import { globalSearch } from '../controllers/search';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/', protect, globalSearch);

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
import resumeRoutes from './routes/resume';
import codingRoutes from './routes/coding';
import noteRoutes from './routes/note';
import jobRoutes from './routes/job';
import searchRoutes from './routes/search';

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
app.use('/api/resumes', resumeRoutes);
app.use('/api/coding', codingRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/search', searchRoutes);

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
    message: "feat(client): build Global Search interface with filter widgets",
    date: getDateOffset(27, 10),
    files: {
      "client/src/pages/GlobalSearch.tsx": `import React, { useState } from 'react';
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
      const response = await api.get(\`/search?q=\${encodeURIComponent(query)}\`);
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
import ResumeManager from './pages/ResumeManager';
import CodingTracker from './pages/CodingTracker';
import Notes from './pages/Notes';
import JobTracker from './pages/JobTracker';
import GlobalSearch from './pages/GlobalSearch';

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
                <Route path="/resumes" element={<ResumeManager />} />
                <Route path="/coding" element={<CodingTracker />} />
                <Route path="/notes" element={<Notes />} />
                <Route path="/jobs" element={<JobTracker />} />
                <Route path="/search" element={<GlobalSearch />} />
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
    message: "feat(server): build Admin analytics API with aggregation metrics",
    date: getDateOffset(28, 4),
    files: {
      "server/src/controllers/admin.ts": `import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { Interview } from '../models/Interview';
import { Resume } from '../models/Resume';
import { AppError } from '../middleware/error';

export const getSystemMetrics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userCount = await User.countDocuments();
    const interviewCount = await Interview.countDocuments();
    const resumeCount = await Resume.countDocuments();

    // Calculate average interview score
    const avgScoreResult = await Interview.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, avg: { $avg: '$overallScore' } } }
    ]);
    const averageScore = avgScoreResult[0]?.avg || 0;

    res.status(200).json({
      success: true,
      data: {
        userCount,
        interviewCount,
        resumeCount,
        averageScore: Math.round(averageScore)
      }
    });
  } catch (error) {
    next(error);
  }
};
`,
      "server/src/routes/admin.ts": `import { Router } from 'express';
import { getSystemMetrics } from '../controllers/admin';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// Protect all routes and restrict to admin only
router.use(protect, restrictTo('admin'));

router.get('/metrics', getSystemMetrics);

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
import resumeRoutes from './routes/resume';
import codingRoutes from './routes/coding';
import noteRoutes from './routes/note';
import jobRoutes from './routes/job';
import searchRoutes from './routes/search';
import adminRoutes from './routes/admin';

const app = reportExpress();

function reportExpress() {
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
  app.use('/api/resumes', resumeRoutes);
  app.use('/api/coding', codingRoutes);
  app.use('/api/notes', noteRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/search', searchRoutes);
  app.use('/api/admin', adminRoutes);

  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });

  app.use(errorHandler);

  return app;
}

export default app;
`
    }
  },
  {
    message: "feat(client): build Admin Panel tables and platform telemetry dashboard",
    date: getDateOffset(28, 10),
    files: {
      "client/src/pages/AdminPanel.tsx": `import React, { useEffect, useState } from 'react';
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
import ResumeManager from './pages/ResumeManager';
import CodingTracker from './pages/CodingTracker';
import Notes from './pages/Notes';
import JobTracker from './pages/JobTracker';
import GlobalSearch from './pages/GlobalSearch';
import AdminPanel from './pages/AdminPanel';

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
                <Route path="/resumes" element={<ResumeManager />} />
                <Route path="/coding" element={<CodingTracker />} />
                <Route path="/notes" element={<Notes />} />
                <Route path="/jobs" element={<JobTracker />} />
                <Route path="/search" element={<GlobalSearch />} />
                
                {/* Admin Only Route */}
                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                  <Route path="/admin" element={<AdminPanel />} />
                </Route>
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
    message: "chore: add Docker multi-stage build files and docker-compose configurations",
    date: getDateOffset(29, 4),
    files: {
      "client/Dockerfile": `FROM node:20-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
`,
      "server/Dockerfile": `FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
`,
      "docker-compose.yml": `version: '3.8'

services:
  mongodb:
    image: mongo:latest
    container_name: mongodb
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db

  server:
    build: ./server
    container_name: server
    ports:
      - "5000:5000"
    environment:
      - PORT=5000
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongodb:27017/interview-prep
      - JWT_SECRET=supersecretjwtkeychangeinproduction
      - JWT_REFRESH_SECRET=supersecretrefreshjwtkeychangeinproduction
    depends_on:
      - mongodb

  client:
    build: ./client
    container_name: client
    ports:
      - "80:80"
    depends_on:
      - server

volumes:
  mongo-data:
`
    }
  },
  {
    message: "test(server): write Jest API tests for authentication endpoints",
    date: getDateOffset(29, 10),
    files: {
      "server/jest.config.js": `module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.ts'],
  verbose: true,
  forceExit: true,
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true,
};
`,
      "server/src/tests/auth.test.ts": `import request from 'supertest';
import app from '../app';
import mongoose from 'mongoose';
import { User } from '../models/User';

describe('Auth Endpoints', () => {
  beforeAll(async () => {
    // Wait for DB setup or mock connection
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/interview-prep-test';
    await mongoose.connect(mongoURI);
  });

  afterAll(async () => {
    await User.deleteMany({});
    await mongoose.connection.close();
  });

  it('should create a new user account successfully', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Tester',
        email: 'test@example.com',
        password: 'password123'
      });
    
    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.email).toEqual('test@example.com');
  });

  it('should reject register requests with duplicate emails', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Tester Dupe',
        email: 'test@example.com',
        password: 'password123'
      });
    
    expect(res.statusCode).toEqual(400);
    expect(res.body.success).toEqual(false);
  });
});
`
    }
  },
  {
    message: "test(server): write Jest controller tests for interview operations",
    date: getDateOffset(30, 4),
    files: {
      "server/src/tests/interview.test.ts": `import request from 'supertest';
import app from '../app';
import mongoose from 'mongoose';
import { User } from '../models/User';
import { Interview } from '../models/Interview';
import { generateAccessToken } from '../utils/token';

describe('Interview Endpoints', () => {
  let token: string;
  let userId: string;

  beforeAll(async () => {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/interview-prep-test';
    await mongoose.connect(mongoURI);

    const user = await User.create({
      name: 'Interview Candidate',
      email: 'candidate@example.com',
      password: 'password123'
    });
    userId = user._id.toString();
    token = generateAccessToken({ id: userId, email: user.email, role: 'user' });
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Interview.deleteMany({});
    await mongoose.connection.close();
  });

  it('should generate an interview with 5 questions', async () => {
    const res = await request(app)
      .post('/api/interviews')
      .set('Authorization', \`Bearer \${token}\`)
      .send({
        role: 'Frontend',
        difficulty: 'Junior',
        techStack: ['React', 'TypeScript']
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.questions.length).toEqual(5);
  });
});
`
    }
  },
  {
    message: "chore: configure GitHub Actions workflow build, lint, and test runs",
    date: getDateOffset(30, 10),
    files: {
      ".github/workflows/build.yml": `name: Node Build CI

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - name: Use Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '20'
        cache: 'npm'
    - run: npm ci
    - run: npm run build
`,
      ".github/workflows/test.yml": `name: API Jest Tests CI

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      mongodb:
        image: mongo:latest
        ports:
          - 27017:27017
    steps:
    - uses: actions/checkout@v4
    - name: Use Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '20'
        cache: 'npm'
    - run: npm ci
    - run: npm run test
`,
      ".github/workflows/lint.yml": `name: Code Quality Linter CI

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - name: Use Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '20'
        cache: 'npm'
    - run: npm ci
    - run: npm run lint
`
    }
  },
  {
    message: "chore: configure GitHub issue and pull request templates",
    date: getDateOffset(31, 4),
    files: {
      ".github/ISSUE_TEMPLATE/bug_report.md": `---
name: Bug report
about: Create a report to help us improve the platform
title: '[BUG] '
labels: bug
assignees: ''
---

**Describe the bug**
A clear and concise description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior.

**Expected behavior**
A clear and concise description of what you expected to happen.

**Screenshots**
If applicable, add screenshots to help explain your problem.
`,
      ".github/ISSUE_TEMPLATE/feature_request.md": `---
name: Feature request
about: Suggest an idea for this platform
title: '[FEATURE] '
labels: enhancement
assignees: ''
---

**Is your feature request related to a problem? Please describe.**
A clear and concise description of what the problem is.

**Describe the solution you'd like**
A clear and concise description of what you want to happen.
`,
      ".github/PULL_REQUEST_TEMPLATE.md": `## Description
Describe your changes in detail.

## Context
Why is this change required? What problem does it solve?

## Testing Checklist
- [ ] Added unit tests
- [ ] Verified build succeeds
- [ ] Code formatted correctly (Prettier/Lint)
`
    }
  },
  {
    message: "docs: create comprehensive setup and API endpoints documentation",
    date: getDateOffset(31, 10),
    files: {
      "docs/setup.md": `# Workspace Setup Guide

Follow these steps to run the AI Interview Preparation Platform locally.

## Prerequisites
- Node.js v20+
- MongoDB v6+ (or Atlas instance)

## Development Setup

1. **Clone the repo and install components:**
   \`\`\`bash
   npm install
   \`\`\`

2. **Configure Environmental variables:**
   Copy the \`server/.env.example\` file to \`server/.env\` and populate variables, including your \`GEMINI_API_KEY\`.

3. **Start services concurrently:**
   \`\`\`bash
   npm run dev
   \`\`\`
   The client will host on \`http://localhost:5173\` and the server on \`http://localhost:5000\`.
`,
      "docs/api.md": `# REST API Documentation

All routes prefix with \`/api\`.

## Auth Services
- \`POST /auth/register\` - Create new account.
- \`POST /auth/login\` - Login and receive tokens.
- \`POST /auth/refresh\` - Refresh expired token values.
- \`POST /auth/verify-email\` - Confirm verification token.

## Mock Assessment
- \`POST /interviews\` - Initialize new Gemini AI interview.
- \`GET /interviews\` - Fetch assessment history lists.
- \`POST /interviews/:id/submit\` - Evaluate answer body.
- \`POST /interviews/:id/complete\` - Finalize report.
`
    }
  },
  {
    message: "docs: create architecture and database relationship diagrams",
    date: getDateOffset(32, 4),
    files: {
      "docs/architecture.md": `# Systems Architecture

The platform follows a layered clean architecture approach.

- **Presentation Layer**: React, Tailwind CSS, and Context State Provider hooks.
- **Application Layer**: Controller route handlers and Mongoose entity schemas.
- **Infrastructure Services**: Nodemailer client wrapper, Cloudinary SDK engine, and Gemini AI.

\`\`\`
Client UI (React/Vite) 
  --> Axios HTTP Calls 
  --> Express Router 
  --> Protected Middleware 
  --> Controllers 
  --> Services (Gemini AI, Database)
\`\`\`
`,
      "docs/database.md": `# MongoDB Schema Relationships

We utilize MongoDB with Mongoose referencing.

- **User**: Base model containing authorization credentials.
- **Profile**: Referenced 1-to-1 with User containing personal history.
- **Interview**: Referenced 1-to-many with User containing assessments.
- **Resume**: Referenced 1-to-1 with User containing versions list.
- **Note**: Referenced 1-to-many with User.
- **Job**: Referenced 1-to-many with User containing job search pipelines.
`
    }
  },
  {
    message: "docs: create project deployment and testing checklists",
    date: getDateOffset(32, 10),
    files: {
      "docs/deployment.md": `# Production Deployment Guide

We support running the workspace on Docker container instances.

## Render / Heroku / AWS Setup

1. Spin up a Managed MongoDB database (e.g. MongoDB Atlas).
2. Deploy the Express Server container using the \`server/Dockerfile\` template. Provide the environment parameters.
3. Deploy the Client Nginx container using the \`client/Dockerfile\` template.
`,
      "docs/testing.md": `# Testing Manual

We use Jest and Supertest to audit API paths.

## Run Tests
\`\`\`bash
npm run test
\`\`\`
Verify both user authentication and mock interview generator suites compile.
`,
      "docs/security.md": `# Security Protocols

We implement modern standards to guard user privacy:

- **JWT Expiry rotation**: Access tokens are kept short-lived (15 minutes). Refresh tokens are rotated.
- **Helmet Security headers**: Activated on Express app initialization.
- **Strict Zod validations**: Protect endpoints from malicious input.
- **Hash encryption**: Salting passwords with bcrypt (rounds: 10).
`,
      "docs/contributing.md": `# Contributing Guidelines

1. Fork the repository.
2. Build on a new feature branch (\`feature/new-widget\`).
3. Formulate testing files for route logic.
4. Pass lint checking: \`npm run lint\`.
5. Submit a detailed PR.
`
    }
  },
  {
    message: "docs: add CHANGELOG, ROADMAP, CODE_OF_CONDUCT and security policies",
    date: getDateOffset(33, 4),
    files: {
      "CHANGELOG.md": `# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-07-17
- Initial release of AI Interview Prep Platform.
- Dynamic Gemini AI technical mock questions generation.
- Real-time answer grading feedback and scoring.
- PDF resume ATS analyzer and tips.
- Kanban style Job applications pipeline tracker.
- Markdown study note files.
- Coding progression statistics handles sync.
`,
      "ROADMAP.md": `# Project Roadmap

- **Q3 2026**: Integrate visual avatar expression checks via WebRTC.
- **Q4 2026**: Support voice recording audio transcripts directly.
- **Q1 2027**: Add system recommendation links for interview review videos.
`,
      "CODE_OF_CONDUCT.md": `# Contributor Covenant Code of Conduct

## Our Pledge
We pledge to make participation in our project a harassment-free experience for everyone.

## Our Standards
Examples of behavior that contributes to a positive environment:
- Using welcoming language.
- Being respectful of differing viewpoints.
- Gracefully accepting constructive criticism.
`,
      "SECURITY.md": `# Security Policy

## Supported Versions
We support security updates for version 1.x.

## Reporting a Vulnerability
Please email security concerns directly to \`security@ai-prep.com\`. Do not open public GitHub issues.
`
    }
  },
  {
    message: "docs: overwrite master README with production-grade details",
    date: getDateOffset(33, 10),
    files: {
      "README.md": `# AI Interview Preparation Platform

An advanced SaaS platform designed to help students and job seekers prepare for technical interviews using Gemini AI-powered feedback, resume ATS optimization, coding tracker synchronizations, notes, and job pipelines.

## Core Pillars
1. **AI Mock Interviews**: Generate customized drills (Frontend, Backend, Full Stack) and receive structural performance reviews.
2. **Resume Optimizer**: Check formatting compliance and keyword density to bypass ATS filtering engines.
3. **Coding Progress Tracker**: Synchronize LeetCode/Codeforces stats and maintain a coding habit heatmap.
4. **Kanban Job Tracker**: Visual pipelines for keeping application schedules organized.

## Quickstart
\`\`\`bash
npm install
npm run dev
\`\`\`
Check [Workspace Setup Guide](docs/setup.md) for env settings.
`
    }
  }
];

async function run() {
  for (const commit of commits) {
    makeCommit(commit);
  }
  console.log('Phase 7, 8, & 9 commits successfully generated!');
}

run().catch(err => {
  console.error('Fatal error building final phases:', err);
  process.exit(1);
});
