import React, { useState } from 'react';
import { fetchApi } from '../api/client';
import { NexusLogo } from '../components/NexusLogo';

interface AuthProps {
  onSuccess: (user: { id: number; username: string }) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const AuthPage: React.FC<AuthProps> = ({ onSuccess, theme, onToggleTheme }) => {
  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const switchTab = (target: 'login' | 'signup') => {
    setTab(target);
    setPassword('');
    setConfirmPassword('');
    setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (tab === 'signup' && password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    try {
      const endpoint = tab === 'login' ? '/auth/login' : '/auth/signup';
      const data = await fetchApi(endpoint, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      if (data.token) {
        localStorage.setItem('nexus_token', data.token);
      }

      onSuccess({ id: data.user_id, username: data.username });
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="min-h-screen w-screen bg-[#f8fafc] dark:bg-[#121318] text-[#0f172a] dark:text-white flex items-center justify-center p-4 relative">
      <button
        type="button"
        onClick={onToggleTheme}
        className="absolute top-4 right-4 bg-white dark:bg-[#20222c] border border-slate-300 dark:border-[#2a2c3a] text-xs px-3.5 py-2 rounded-xl text-slate-800 dark:text-slate-200 font-medium shadow-sm hover:bg-slate-100 dark:hover:bg-[#282a38] transition"
      >
        Theme: {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
      </button>

      <div className="bg-white dark:bg-[#181920] border border-slate-200 dark:border-[#2e3040] rounded-3xl w-full max-w-md p-8 space-y-6 shadow-2xl">
        <div className="flex flex-col items-center gap-3 text-center">
          <NexusLogo className="w-16 h-8" />
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Nexus</h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Context-aware RAG Assistant grounding answers in live user documents.
          </p>
        </div>

        <div className="flex bg-slate-100 dark:bg-[#121318] p-1 rounded-xl border border-slate-200 dark:border-[#2a2c3a]">
          <button
            type="button"
            onClick={() => switchTab('login')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
              tab === 'login' ? 'bg-white dark:bg-[#20222c] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchTab('signup')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
              tab === 'signup' ? 'bg-white dark:bg-[#20222c] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1 font-medium">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white text-xs p-3 rounded-xl outline-none focus:border-indigo-500"
              placeholder="Enter username"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1 font-medium">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white text-xs p-3 rounded-xl outline-none focus:border-indigo-500"
              placeholder="Enter password"
            />
          </div>

          {tab === 'signup' && (
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1 font-medium">Confirm Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#121318] border border-slate-300 dark:border-[#2a2c3a] text-slate-900 dark:text-white text-xs p-3 rounded-xl outline-none focus:border-indigo-500"
                placeholder="Confirm password"
              />
            </div>
          )}

          {errorMsg && <div className="text-xs text-red-500 font-medium">{errorMsg}</div>}

          {/* Soft-Tint Dulled Emerald Pill Button */}
          <button
            type="submit"
            className="w-full bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 font-bold py-3 rounded-xl text-xs transition shadow-sm"
          >
            {tab === 'login' ? 'Sign In to Nexus' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};