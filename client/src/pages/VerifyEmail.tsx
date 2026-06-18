import React, { useEffect, useState } from 'react';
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
