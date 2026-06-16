import React from 'react';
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
