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
    message: "feat(client): set up main router and entry App component with layout structures",
    date: getDateOffset(11, 4),
    files: {
      "client/src/App.tsx": `import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { GuestRoute } from './components/GuestRoute';

// Placeholder/lazy loaded components to keep things compile-safe
const Landing = () => <div className="p-8 text-center text-2xl">Landing Page</div>;
const Login = () => <div className="p-8 text-center text-2xl">Login Page</div>;
const Register = () => <div className="p-8 text-center text-2xl">Register Page</div>;
const ForgotPassword = () => <div className="p-8 text-center text-2xl">Forgot Password Page</div>;
const ResetPassword = () => <div className="p-8 text-center text-2xl">Reset Password Page</div>;
const VerifyEmail = () => <div className="p-8 text-center text-2xl">Verify Email Page</div>;
const Dashboard = () => <div className="p-8 text-center text-2xl">Dashboard Page</div>;
const Profile = () => <div className="p-8 text-center text-2xl">Profile Page</div>;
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
      "client/src/main.tsx": `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
`
    }
  },
  {
    message: "feat(client): implement premium landing page with glassmorphic elements and dark mode",
    date: getDateOffset(11, 10),
    files: {
      "client/src/pages/Landing.tsx": `import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Shield, Sparkles, Code, FileText, BarChart2, Moon, Sun } from 'lucide-react';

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
            {theme === 'dark' ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-slate-600" />}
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
          Master behavioral and coding interviews with real-time AI feedback, track your progress across LeetCode, analyze your resume ATS score, and track job offers in one unified platform.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mb-20 justify-center">
          <Link 
            to={user ? "/dashboard" : "/register"} 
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
              Generate role-specific mock interviews. Receive detailed verbal evaluation, body language check, and target scores based on custom tech stacks.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass p-8 rounded-2xl shadow-xl transition hover:-translate-y-1">
            <div className="h-12 w-12 bg-indigo-500/10 dark:bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-6">
              <FileText size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3">ATS Resume Optimizer</h3>
            <p className="text-slate-500 dark:text-slate-400">
              Upload your resume and get immediate ATS feedback. Identify resume keyword gaps, structural issues, and get direct tips to pass hiring screens.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass p-8 rounded-2xl shadow-xl transition hover:-translate-y-1">
            <div className="h-12 w-12 bg-emerald-500/10 dark:bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-6">
              <Code size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3">Coding Trackers</h3>
            <p className="text-slate-500 dark:text-slate-400">
              Connect your LeetCode, Codeforces, and GeeksForGeeks profiles. Visualize solve counters, difficulty metrics, and maintain a daily practice heatmap.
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
`,
      "client/src/App.tsx": `import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { GuestRoute } from './components/GuestRoute';
import Landing from './pages/Landing';

// Placeholders
const Login = () => <div className="p-8 text-center text-2xl">Login Page</div>;
const Register = () => <div className="p-8 text-center text-2xl">Register Page</div>;
const ForgotPassword = () => <div className="p-8 text-center text-2xl">Forgot Password Page</div>;
const ResetPassword = () => <div className="p-8 text-center text-2xl">Reset Password Page</div>;
const VerifyEmail = () => <div className="p-8 text-center text-2xl">Verify Email Page</div>;
const Dashboard = () => <div className="p-8 text-center text-2xl">Dashboard Page</div>;
const Profile = () => <div className="p-8 text-center text-2xl">Profile Page</div>;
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
    message: "feat(client): build Login page with form validation and loading states",
    date: getDateOffset(12, 4),
    files: {
      "client/src/pages/Login.tsx": `import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Sparkles } from 'lucide-react';
import api from '../services/api';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      const { accessToken, refreshToken, user } = response.data.data;
      login(accessToken, refreshToken, user);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md glass p-8 rounded-3xl shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/30 text-xl mb-4">
            A
          </div>
          <h2 className="text-3xl font-extrabold">Welcome Back</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1.5 text-sm">
            Sign in to access your interview dashboard
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl p-4 mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
              placeholder="name@domain.com"
              required
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium" htmlFor="password">
                Password
              </label>
              <Link 
                to="/forgot-password" 
                className="text-xs text-blue-600 hover:text-blue-500 transition"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl transition shadow-lg shadow-blue-600/30 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center mt-8 text-sm">
          <span className="text-slate-500">Don't have an account? </span>
          <Link to="/register" className="text-blue-600 hover:text-blue-500 font-semibold transition">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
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

// Placeholders
const Register = () => <div className="p-8 text-center text-2xl">Register Page</div>;
const ForgotPassword = () => <div className="p-8 text-center text-2xl">Forgot Password Page</div>;
const ResetPassword = () => <div className="p-8 text-center text-2xl">Reset Password Page</div>;
const VerifyEmail = () => <div className="p-8 text-center text-2xl">Verify Email Page</div>;
const Dashboard = () => <div className="p-8 text-center text-2xl">Dashboard Page</div>;
const Profile = () => <div className="p-8 text-center text-2xl">Profile Page</div>;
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
    message: "feat(client): build Register page with verify email redirect trigger",
    date: getDateOffset(12, 10),
    files: {
      "client/src/pages/Register.tsx": `import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    setLoading(true);

    try {
      await api.post('/auth/register', { name, email, password });
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md glass p-8 rounded-3xl text-center shadow-2xl">
          <div className="h-16 w-16 bg-blue-500/10 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold">
            &check;
          </div>
          <h2 className="text-3xl font-extrabold mb-4">Registration Successful</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            We have sent a verification link to <strong className="text-slate-900 dark:text-white">{email}</strong>. 
            Please open the link to verify your account.
          </p>
          <Link 
            to="/login" 
            className="inline-block w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl transition"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md glass p-8 rounded-3xl shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/30 text-xl mb-4">
            A
          </div>
          <h2 className="text-3xl font-extrabold">Create Account</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1.5 text-sm">
            Sign up for free and begin technical mock drills
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl p-4 mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2" htmlFor="name">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
              placeholder="John Doe"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
              placeholder="name@domain.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl transition shadow-lg shadow-blue-600/30 disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Get Started'}
          </button>
        </form>

        <div className="text-center mt-8 text-sm">
          <span className="text-slate-500">Already have an account? </span>
          <Link to="/login" className="text-blue-600 hover:text-blue-500 font-semibold transition">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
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

// Placeholders
const ForgotPassword = () => <div className="p-8 text-center text-2xl">Forgot Password Page</div>;
const ResetPassword = () => <div className="p-8 text-center text-2xl">Reset Password Page</div>;
const VerifyEmail = () => <div className="p-8 text-center text-2xl">Verify Email Page</div>;
const Dashboard = () => <div className="p-8 text-center text-2xl">Dashboard Page</div>;
const Profile = () => <div className="p-8 text-center text-2xl">Profile Page</div>;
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
    message: "feat(client): build ForgotPassword and ResetPassword page components",
    date: getDateOffset(13, 4),
    files: {
      "client/src/pages/ForgotPassword.tsx": `import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await api.post('/auth/forgot-password', { email });
      setMessage(response.data.message);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Request failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md glass p-8 rounded-3xl shadow-2xl">
        <h2 className="text-3xl font-extrabold text-center mb-2">Reset Password</h2>
        <p className="text-slate-500 dark:text-slate-400 text-center text-sm mb-8 leading-relaxed">
          Provide your email address and we'll send reset instructions.
        </p>

        {message && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl p-4 mb-6 text-sm">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl p-4 mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
              placeholder="name@domain.com"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl transition shadow-lg shadow-blue-600/30 disabled:opacity-50"
          >
            {loading ? 'Sending link...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="text-center mt-8 text-sm">
          <Link to="/login" className="text-blue-600 hover:text-blue-500 font-semibold transition">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
`,
      "client/src/pages/ResetPassword.tsx": `import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !confirmPassword) return;
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError('');

    try {
      await api.post('/auth/reset-password', { token, password });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Password reset failed. Token might be expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md glass p-8 rounded-3xl shadow-2xl">
        <h2 className="text-3xl font-extrabold text-center mb-6">Create New Password</h2>

        {success ? (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl p-4 text-center text-sm">
            Password reset successfully! Redirecting to login...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl p-4 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2" htmlFor="password">
                New Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
                placeholder="••••••••"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" htmlFor="confirmPassword">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || !token}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl transition shadow-lg shadow-blue-600/30 disabled:opacity-50"
            >
              {loading ? 'Resetting password...' : 'Reset Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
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

// Placeholders
const VerifyEmail = () => <div className="p-8 text-center text-2xl">Verify Email Page</div>;
const Dashboard = () => <div className="p-8 text-center text-2xl">Dashboard Page</div>;
const Profile = () => <div className="p-8 text-center text-2xl">Profile Page</div>;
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
    message: "feat(client): build VerifyEmail page with direct token verify call",
    date: getDateOffset(13, 10),
    files: {
      "client/src/pages/VerifyEmail.tsx": `import React, { useEffect, useState } from 'react';
      import { Link, useSearchParams } from 'react-router-dom';
      import api from '../services/api';
      
      export const VerifyEmail: React.FC = () => {
        const [searchParams] = useSearchParams();
        const token = searchParams.get('token');
        
        const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
        const [message, setMessage] = useState('');
      
        useEffect(() => {
          if (!token) {
            setStatus('error');
            setMessage('No verification token provided.');
            return;
          }
      
          const verify = async () => {
            try {
              const res = await api.post('/auth/verify-email', { token });
              setStatus('success');
              setMessage(res.data.message);
            } catch (err: any) {
              setStatus('error');
              setMessage(err.response?.data?.message || 'Verification failed. Link might be expired.');
            }
          };
      
          verify();
        }, [token]);
      
        return (
          <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
            <div className="w-full max-w-md glass p-8 rounded-3xl text-center shadow-2xl">
              {status === 'loading' && (
                <div className="space-y-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto"></div>
                  <h2 className="text-2xl font-bold">Verifying Email...</h2>
                  <p className="text-slate-500">Please hold on while we confirm your email.</p>
                </div>
              )}
      
              {status === 'success' && (
                <div className="space-y-6">
                  <div className="h-16 w-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
                    &check;
                  </div>
                  <h2 className="text-3xl font-extrabold">Verified!</h2>
                  <p className="text-slate-500 dark:text-slate-400">{message}</p>
                  <Link 
                    to="/login" 
                    className="inline-block w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl transition"
                  >
                    Go to Sign In
                  </Link>
                </div>
              )}
      
              {status === 'error' && (
                <div className="space-y-6">
                  <div className="h-16 w-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
                    &times;
                  </div>
                  <h2 className="text-3xl font-extrabold text-red-500">Verification Failed</h2>
                  <p className="text-slate-500 dark:text-slate-400">{message}</p>
                  <Link 
                    to="/login" 
                    className="inline-block w-full bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 font-semibold py-3.5 rounded-xl transition"
                  >
                    Back to Login
                  </Link>
                </div>
              )}
            </div>
          </div>
        );
      };
      
      export default VerifyEmail;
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

// Placeholders
const Dashboard = () => <div className="p-8 text-center text-2xl">Dashboard Page</div>;
const Profile = () => <div className="p-8 text-center text-2xl">Profile Page</div>;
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
    message: "feat(client): create responsive Shell Layout with Sidebar and Theme Toggle",
    date: getDateOffset(14, 4),
    files: {
      "client/src/layouts/ShellLayout.tsx": `import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  LayoutDashboard, 
  Sparkles, 
  FileText, 
  Code, 
  BookOpen, 
  Briefcase, 
  User, 
  LogOut, 
  Moon, 
  Sun, 
  Menu, 
  X,
  Search
} from 'lucide-react';

interface ShellLayoutProps {
  children: React.ReactNode;
}

export const ShellLayout: React.FC<ShellLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Interview', path: '/interviews/new', icon: Sparkles },
    { name: 'Resume Manager', path: '/resumes', icon: FileText },
    { name: 'Coding Tracker', path: '/coding', icon: Code },
    { name: 'Notes', path: '/notes', icon: BookOpen },
    { name: 'Job Tracker', path: '/jobs', icon: Briefcase },
    { name: 'Global Search', path: '/search', icon: Search },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-slate-50 flex transition-colors duration-300">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar Panel */}
      <aside className={\`fixed top-0 bottom-0 left-0 z-50 w-64 glass border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between py-6 px-4 transform transition-transform duration-300 md:translate-x-0 \${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}\`}>
        <div>
          <div className="flex items-center justify-between px-2 mb-8">
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white shadow-md">
                A
              </div>
              <span className="font-bold text-lg">AI Prep</span>
            </Link>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 md:hidden"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) => 
                    \`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all \${isActive ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-500 hover:bg-slate-200/50 dark:text-slate-400 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'}\`
                  }
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon size={18} />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-4">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-semibold text-slate-400">THEME</span>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            >
              {theme === 'dark' ? <Sun size={18} className="text-yellow-400" /> : <Moon size={18} className="text-slate-500" />}
            </button>
          </div>

          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs uppercase">
                {user?.name.slice(0, 2) || 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold truncate max-w-[120px]">{user?.name}</p>
                <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{user?.email}</p>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="p-2 text-red-500 hover:bg-red-500/10 rounded-full transition"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 md:px-10 z-10 glass-nav md:bg-transparent">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-2 -ml-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 md:hidden"
          >
            <Menu size={20} />
          </button>
          <div className="font-semibold text-md hidden md:block">
            Welcome back, {user?.name}!
          </div>
          <div className="text-xs font-bold bg-blue-500/10 text-blue-600 px-3 py-1 rounded-full uppercase border border-blue-500/20">
            {user?.role} Account
          </div>
        </header>

        <main className="flex-grow p-6 md:p-10 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default ShellLayout;
`
    }
  },
  {
    message: "feat(server): create Mongoose Profile model for user bio, experience, and links",
    date: getDateOffset(14, 10),
    files: {
      "server/src/models/Profile.ts": `import { Schema, model, Document } from 'mongoose';

export interface IProfile extends Document {
  userId: Schema.Types.ObjectId;
  avatarUrl?: string;
  headline?: string;
  bio?: string;
  skills: string[];
  experience: {
    title: string;
    company: string;
    startDate: Date;
    endDate?: Date;
    current: boolean;
    description?: string;
  }[];
  education: {
    school: string;
    degree: string;
    fieldOfStudy: string;
    startDate: Date;
    endDate?: Date;
    current: boolean;
  }[];
  socials: {
    github?: string;
    linkedin?: string;
    portfolio?: string;
  };
}

const ProfileSchema = new Schema<IProfile>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  avatarUrl: String,
  headline: {
    type: String,
    trim: true
  },
  bio: {
    type: String,
    trim: true
  },
  skills: {
    type: [String],
    default: []
  },
  experience: [
    {
      title: { type: String, required: true },
      company: { type: String, required: true },
      startDate: { type: Date, required: true },
      endDate: Date,
      current: { type: Boolean, default: false },
      description: String
    }
  ],
  education: [
    {
      school: { type: String, required: true },
      degree: { type: String, required: true },
      fieldOfStudy: { type: String, required: true },
      startDate: { type: Date, required: true },
      endDate: Date,
      current: { type: Boolean, default: false }
    }
  ],
  socials: {
    github: String,
    linkedin: String,
    portfolio: String
  }
}, {
  timestamps: true
});

export const Profile = model<IProfile>('Profile', ProfileSchema);
`
    }
  },
  {
    message: "feat(server): set up file upload configuration with Multer and Cloudinary",
    date: getDateOffset(15, 4),
    files: {
      "server/src/services/cloudinary.ts": `import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env';
import { logger } from '../config/logger';

let isCloudinaryConfigured = false;

if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
  isCloudinaryConfigured = true;
  logger.info('Cloudinary SDK configured successfully.');
} else {
  logger.warn('Cloudinary config missing. Fallback local file storage will be utilized.');
}

export const uploadToCloudinary = async (
  fileBuffer: Buffer,
  folder: string
): Promise<{ secure_url: string; public_id: string } | null> => {
  if (!isCloudinaryConfigured) {
    return null;
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) {
          logger.error(\`Cloudinary upload error: \${error.message}\`);
          return reject(error);
        }
        if (result) {
          return resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        }
        reject(new Error('Cloudinary upload result undefined'));
      }
    );
    uploadStream.end(fileBuffer);
  });
};
`,
      "server/src/middleware/upload.ts": `import multer from 'multer';
import { AppError } from './error';

const storage = multer.memoryStorage();

const fileFilter = (req: any, file: any, cb: any) => {
  // Accept images and pdfs
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Invalid file type. Only JPEG, PNG, and PDF are allowed.', 400), false);
  }
};

export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter,
});
`
    }
  },
  {
    message: "feat(server): implement profile management controllers and upload routes",
    date: getDateOffset(15, 10),
    files: {
      "server/src/controllers/profile.ts": `import { Request, Response, NextFunction } from 'express';
import { Profile } from '../models/Profile';
import { AppError } from '../middleware/error';
import { uploadToCloudinary } from '../services/cloudinary';
import { logger } from '../config/logger';

export const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    
    let profile = await Profile.findOne({ userId: req.user.id }).populate('userId', 'name email');
    
    // Auto-create empty profile on first load
    if (!profile) {
      profile = await Profile.create({
        userId: req.user.id,
        skills: [],
        experience: [],
        education: [],
        socials: {}
      });
      profile = await profile.populate('userId', 'name email');
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    
    const { headline, bio, skills, experience, education, socials } = req.body;

    let profile = await Profile.findOne({ userId: req.user.id });
    if (!profile) {
      profile = new Profile({ userId: req.user.id });
    }

    profile.headline = headline ?? profile.headline;
    profile.bio = bio ?? profile.bio;
    profile.skills = skills ?? profile.skills;
    profile.experience = experience ?? profile.experience;
    profile.education = education ?? profile.education;
    profile.socials = socials ?? profile.socials;

    await profile.save();
    profile = await profile.populate('userId', 'name email');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

export const uploadAvatar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    if (!req.file) return next(new AppError('Please provide an image file', 400));

    logger.info(\`Uploading avatar for user \${req.user.email}\`);

    // Upload to Cloudinary
    let avatarUrl = '';
    const cloudinaryRes = await uploadToCloudinary(req.file.buffer, 'avatars');
    
    if (cloudinaryRes) {
      avatarUrl = cloudinaryRes.secure_url;
    } else {
      // Mock / local save url
      avatarUrl = \`data:\${req.file.mimetype};base64,\${req.file.buffer.toString('base64')}\`;
    }

    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id },
      { avatarUrl },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: profile
    });
  } catch (error) {
    next(error);
  }
};
`,
      "server/src/routes/profile.ts": `import { Router } from 'express';
import { getProfile, updateProfile, uploadAvatar } from '../controllers/profile';
import { protect } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.use(protect);

router.get('/', getProfile);
router.put('/', updateProfile);
router.post('/avatar', upload.single('avatar'), uploadAvatar);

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
    message: "feat(client): build profile editor form with avatar upload and skills tag input",
    date: getDateOffset(16, 4),
    files: {
      "client/src/pages/Profile.tsx": `import React, { useEffect, useState } from 'react';
import ShellLayout from '../layouts/ShellLayout';
import api from '../services/api';
import { Camera, Plus, Trash, Globe, Linkedin, Github } from 'lucide-react';

interface ProfileData {
  headline?: string;
  bio?: string;
  skills: string[];
  socials: {
    github?: string;
    linkedin?: string;
    portfolio?: string;
  };
  avatarUrl?: string;
}

export const Profile: React.FC = () => {
  const [profile, setProfile] = useState<ProfileData>({
    skills: [],
    socials: {}
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/profile');
        setProfile(response.data.data);
        if (response.data.data.avatarUrl) {
          setAvatarPreview(response.data.data.avatarUrl);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Save avatar first if changed
      if (avatarFile) {
        const formData = new FormData();
        formData.append('avatar', avatarFile);
        await api.post('/profile/avatar', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      
      const response = await api.put('/profile', profile);
      setProfile(response.data.data);
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !profile.skills.includes(newSkill.trim())) {
      setProfile(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setProfile(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  if (loading) {
    return (
      <ShellLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-32 w-32 bg-slate-300 rounded-full mx-auto" />
          <div className="h-6 bg-slate-300 w-1/3 mx-auto rounded" />
          <div className="h-24 bg-slate-300 rounded-xl" />
        </div>
      </ShellLayout>
    );
  }

  return (
    <ShellLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold mb-8">Professional Profile</h1>
        
        <form onSubmit={handleSave} className="space-y-8">
          {/* Avatar Upload */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative h-32 w-32">
              <div className="h-full w-full rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-slate-400 text-3xl font-bold">U</span>
                )}
              </div>
              <label htmlFor="avatar-file" className="absolute bottom-1 right-1 h-9 w-9 bg-blue-600 rounded-full flex items-center justify-center cursor-pointer text-white shadow hover:bg-blue-700 transition">
                <Camera size={16} />
              </label>
              <input id="avatar-file" type="file" onChange={handleAvatarChange} className="hidden" accept="image/*" />
            </div>
            <p className="text-xs text-slate-400">PNG, JPG, or JPEG up to 5MB.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Headline</label>
              <input
                type="text"
                value={profile.headline || ''}
                onChange={e => setProfile(prev => ({ ...prev, headline: e.target.value }))}
                className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
                placeholder="Software Engineer Intern | React & Express Developer"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-2">Portfolio Website</label>
              <div className="relative">
                <Globe className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                <input
                  type="url"
                  value={profile.socials.portfolio || ''}
                  onChange={e => setProfile(prev => ({ ...prev, socials: { ...prev.socials, portfolio: e.target.value } }))}
                  className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:border-blue-500 transition"
                  placeholder="https://myportfolio.dev"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Biography / Career Summary</label>
            <textarea
              value={profile.bio || ''}
              onChange={e => setProfile(prev => ({ ...prev, bio: e.target.value }))}
              rows={4}
              className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
              placeholder="Tell hiring managers about yourself..."
            />
          </div>

          {/* Skills tags */}
          <div>
            <label className="block text-sm font-semibold mb-2">Skills & Technology Stack</label>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                className="flex-1 bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
                placeholder="React, TypeScript, Java, DevOps..."
              />
              <button 
                type="button" 
                onClick={addSkill}
                className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 font-semibold px-6 rounded-xl transition"
              >
                <Plus size={20} />
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {profile.skills.map(skill => (
                <span key={skill} className="inline-flex items-center gap-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 px-3.5 py-1.5 rounded-full text-xs font-semibold">
                  {skill}
                  <button type="button" onClick={() => removeSkill(skill)} className="hover:text-red-500 font-bold">&times;</button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-2">LinkedIn URL</label>
              <div className="relative">
                <Linkedin className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                <input
                  type="url"
                  value={profile.socials.linkedin || ''}
                  onChange={e => setProfile(prev => ({ ...prev, socials: { ...prev.socials, linkedin: e.target.value } }))}
                  className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:border-blue-500 transition"
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-2">GitHub Profile URL</label>
              <div className="relative">
                <Github className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                <input
                  type="url"
                  value={profile.socials.github || ''}
                  onChange={e => setProfile(prev => ({ ...prev, socials: { ...prev.socials, github: e.target.value } }))}
                  className="w-full bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:border-blue-500 transition"
                  placeholder="https://github.com/username"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3.5 rounded-xl transition shadow-lg shadow-blue-600/30 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </ShellLayout>
  );
};

export default Profile;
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

// Placeholders
const Dashboard = () => <div className="p-8 text-center text-2xl">Dashboard Page</div>;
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
    message: "feat(client): create Dashboard metrics cards and loading skeleton components",
    date: getDateOffset(16, 10),
    files: {
      "client/src/pages/Dashboard.tsx": `import React, { useEffect, useState } from 'react';
import ShellLayout from '../layouts/ShellLayout';
import { 
  Sparkles, 
  FileText, 
  Code, 
  TrendingUp, 
  Flame, 
  Target, 
  Activity 
} from 'lucide-react';
import api from '../services/api';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    interviewScore: 84,
    totalInterviews: 12,
    resumeScore: 78,
    codingSolved: 145,
    streak: 6,
    weeklyActivity: [1, 2, 0, 4, 3, 5, 2] // Sun-Sat
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulating loading for beautiful skeleton demo
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const cards = [
    { name: 'AI Interview Score', val: \`\${stats.interviewScore}%\`, desc: 'Average feedback score', icon: Target, color: 'text-blue-500 bg-blue-500/10' },
    { name: 'Total Interviews', val: stats.totalInterviews, desc: 'Completed drills', icon: Sparkles, color: 'text-purple-500 bg-purple-500/10' },
    { name: 'ATS Resume Score', val: \`\${stats.resumeScore}/100\`, desc: 'Current resume version', icon: FileText, color: 'text-indigo-500 bg-indigo-500/10' },
    { name: 'Coding Progress', val: stats.codingSolved, desc: 'LeetCode / CF problems', icon: Code, color: 'text-emerald-500 bg-emerald-500/10' },
  ];

  if (loading) {
    return (
      <ShellLayout>
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
            ))}
          </div>
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      </ShellLayout>
    );
  }

  return (
    <ShellLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Performance Summary</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Track metrics and readiness indicators.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.name} className="glass p-6 rounded-2xl shadow-lg relative overflow-hidden transition-all hover:scale-[1.02]">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">{c.name}</span>
                  <div className={\`p-2.5 rounded-xl \${c.color}\`}>
                    <Icon size={20} />
                  </div>
                </div>
                <div className="text-3xl font-bold mb-1">{c.val}</div>
                <span className="text-xs text-slate-400">{c.desc}</span>
              </div>
            );
          })}
        </div>

        {/* Action center */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass p-6 rounded-2xl md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <Activity size={20} className="text-blue-500" />
              <h3 className="font-bold text-lg">Weekly Activity</h3>
            </div>
            
            <div className="h-44 flex items-end gap-3 px-4 pt-4 border-b border-slate-200 dark:border-slate-800">
              {stats.weeklyActivity.map((val, idx) => {
                const heightPercent = (val / 5) * 100; // max value of 5
                const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <div 
                      className="w-full bg-blue-600/80 hover:bg-blue-600 rounded-t-lg transition-all shadow-md shadow-blue-500/20"
                      style={{ height: \`\${Math.max(heightPercent, 5)}%\` }}
                    />
                    <span className="text-xs text-slate-400 font-medium mb-1">{days[idx]}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass p-6 rounded-2xl flex flex-col items-center justify-center text-center">
            <div className="h-16 w-16 bg-orange-500/10 text-orange-500 rounded-full flex items-center justify-center mb-4">
              <Flame size={32} className="fill-orange-500 animate-bounce" />
            </div>
            <h3 className="text-2xl font-extrabold">{stats.streak} Days</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5 max-w-[200px]">
              You are on a roll! Complete a drill daily to maintain your learning streak.
            </p>
          </div>
        </div>
      </div>
    </ShellLayout>
  );
};

export default Dashboard;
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
    message: "feat(client): implement mock-analytics data engine for coding trackers and streak calculations",
    date: getDateOffset(17, 4),
    files: {
      "client/src/utils/analytics.ts": `// Client analytics helper engine to calculate user progress scores
export const calculateAtsScoring = (keywordsCount: number, skillsMatch: number): number => {
  const base = 40;
  const keywordFactor = Math.min(keywordsCount * 4, 30);
  const skillFactor = Math.min(skillsMatch * 5, 30);
  return base + keywordFactor + skillFactor;
};

export const getStreakMessage = (streak: number): string => {
  if (streak === 0) return 'Start your streak today!';
  if (streak < 3) return 'Off to a solid start!';
  if (streak < 7) return 'Great work, keep pushing!';
  return 'Unstoppable! You are mastering this.';
};
`
    }
  }
];

async function run() {
  for (const commit of commits) {
    makeCommit(commit);
  }
  console.log('Phase 3 & 4 commits successfully generated!');
}

run().catch(err => {
  console.error('Fatal error building Phase 3 & 4:', err);
  process.exit(1);
});
