import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import AuthLayout from './AuthLayout';
import { SEO } from '@/components/SEO';

export default function ForgotPasswordPage() {
  return (
    <>
      <SEO title="Reset Password" description="Recover access to your YuviStack account." />
      <AuthLayout
        title="Password Recovery"
        subtitle="Need help getting back into your YuviStack account?"
      >
        <div className="space-y-6">
          <div className="p-4 rounded border border-[var(--border)] bg-[var(--muted)]/40 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
              <MailCheck className="h-4 w-4" /> Self-Service Email Reset Coming Soon
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
              Automated email password reset is currently being configured. If you are locked out, you can create a new free account anytime or change your password once signed in from Settings.
            </p>
          </div>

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
