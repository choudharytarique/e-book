import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Mail, User, Phone, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { api } from '../services/api';

type Mode = 'login' | 'register' | 'forgot' | 'reset';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = (searchParams.get('mode') as Mode) || 'login';
  const [mode, setMode] = useState<Mode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState(searchParams.get('token') || '');
  const [busy, setBusy] = useState(false);

  const { login, register } = useAuth();
  const { showToast, refreshStore } = useStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        await refreshStore();
        showToast('Welcome back to BOOKORA!', 'success');
        navigate('/');
      } else if (mode === 'register') {
        await register(fullName, email, password, phone);
        await refreshStore();
        showToast('Account created! Welcome to BOOKORA.', 'success');
        navigate('/');
      } else if (mode === 'forgot') {
        const res = await api.forgotPassword(email);
        showToast(res.message, 'info');
        setMode('reset');
      } else if (mode === 'reset') {
        const res = await api.resetPassword({ token: resetToken, newPassword: password });
        showToast(res.message, 'success');
        setMode('login');
      }
    } catch (err: any) {
      showToast(err.message || 'Authentication failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-neon">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/25 text-xs text-purple-200 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            BOOKORA Account
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            {mode === 'login' && 'Sign In'}
            {mode === 'register' && 'Create Account'}
            {mode === 'forgot' && 'Forgot Password'}
            {mode === 'reset' && 'Reset Password'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {mode === 'login' && 'Access your purchased eBooks and reading progress.'}
            {mode === 'register' && 'Start building your personal digital library.'}
            {mode === 'forgot' && 'We will send a secure reset token to your email.'}
            {mode === 'reset' && 'Enter your reset token and choose a new password.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="text-xs text-slate-300 block mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-purple-400"
                />
              </div>
            </div>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
            <div>
              <label className="text-xs text-slate-300 block mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-purple-400"
                />
              </div>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="text-xs text-slate-300 block mb-1">Phone (Optional, for UPI/Receipts)</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-purple-400"
                />
              </div>
            </div>
          )}

          {mode === 'reset' && (
            <div>
              <label className="text-xs text-slate-300 block mb-1">Reset Token</label>
              <input
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Paste reset token"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-purple-400"
              />
            </div>
          )}

          {mode !== 'forgot' && (
            <div>
              <label className="text-xs text-slate-300 block mb-1">
                {mode === 'reset' ? 'New Password (min 8 chars)' : 'Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={mode === 'login' ? 1 : 8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-purple-400"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3.5 rounded-xl neon-btn font-display font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <span>
              {busy
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                ? 'Create Account'
                : mode === 'forgot'
                ? 'Send Reset Link'
                : 'Reset Password'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          {mode === 'login' ? (
            <>
              <button onClick={() => setMode('register')} className="text-purple-300 hover:underline">
                Create new account
              </button>
              <button onClick={() => setMode('forgot')} className="text-cyan-300 hover:underline">
                Forgot password?
              </button>
            </>
          ) : (
            <button onClick={() => setMode('login')} className="text-purple-300 hover:underline mx-auto">
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
