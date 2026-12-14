import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import LoadingState from '../../components/LoadingState';

export default function AdminLogin() {
  const { user, loading, login } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (loading) return <LoadingState label="Checking session..." />;
  if (user) return <Navigate to="/admin" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zeovus-stone flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white border border-zeovus-border p-8">
        <div className="mb-6">
          <img
            src="/assets/zeovus-health-logo.png"
            alt="Zeovus Health"
            width="136"
            height="62"
            className="h-11 w-auto mb-5"
          />
          <p className="font-ui text-xs font-bold uppercase tracking-widest text-zeovus-brown mb-1">
            Administration
          </p>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-zeovus-ink">
            Sign in to Zeovus CMS
          </h1>
        </div>

        {error && (
          <div role="alert" className="mb-5 p-3.5 bg-red-50 border border-red-300 text-red-900 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block font-ui text-sm font-semibold text-zeovus-ink mb-1.5">
              Email address
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 min-h-[44px] border border-zeovus-border text-zeovus-ink"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block font-ui text-sm font-semibold text-zeovus-ink mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-3.5 pr-11 py-2.5 min-h-[44px] border border-zeovus-border text-zeovus-ink"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-zeovus-slate hover:text-zeovus-ink"
              >
                {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 min-h-[46px] bg-zeovus-blue hover:bg-zeovus-blue-dark disabled:opacity-60 text-white font-ui text-sm font-bold transition-colors"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
