import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, MailCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from './AuthLayout';
import { SEO } from '@/components/SEO';
import api from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [devResetPath, setDevResetPath] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      const res: any = await api.post('/auth/forgot-password', { email: email.trim() });
      setSubmitted(true);
      setDevResetPath(res.data?.devResetPath || null);
      toast.success('Reset instructions generated');
    } catch (err: any) {
      setError(err.message || 'Could not process reset request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Forgot Password" description="Recover access to your YuviStack account." />
      <AuthLayout
        title="Password Recovery"
        subtitle="Enter your email address to reset your password."
      >
        <div className="space-y-5">
          {submitted ? (
            <div className="p-4 rounded-lg border border-[var(--border)] bg-[var(--muted)]/40 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
                <MailCheck className="h-4 w-4 text-emerald-500" /> Check Reset Link
              </div>
              <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                If an account exists for <strong>{email}</strong>, a password reset link has been generated (valid for 15 minutes).
              </p>
              {devResetPath && (
                <Link
                  to={devResetPath}
                  className="inline-flex items-center justify-center w-full rounded-lg bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-[var(--primary-foreground)] hover:opacity-95 transition-opacity"
                >
                  Open Reset Password Form →
                </Link>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div role="alert" className="px-3.5 py-2.5 border-l-2 border-red-500 bg-red-50 text-red-700 text-xs font-medium rounded-r-lg">
                  {error}
                </div>
              )}

              <div>
                <label className="account-label" htmlFor="reset-email">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="account-input"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="account-submit-btn w-full cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? 'Generating link...' : 'Send Reset Link'}
              </button>
            </form>
          )}

          <div className="flex items-center justify-between pt-2">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest hover:underline text-[var(--foreground)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
            </Link>
            <Link
              to="/register"
              className="text-xs font-semibold uppercase tracking-widest hover:underline text-[var(--accent)]"
            >
              Create New Account
            </Link>
          </div>
        </div>
      </AuthLayout>
    </>
  );
}
