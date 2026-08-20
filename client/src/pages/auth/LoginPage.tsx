import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import AuthLayout from './AuthLayout';
import toast from 'react-hot-toast';
import { SEO } from '@/components/SEO';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsSubmitting(true);
    setError('');
    try {
      await login(data);
      toast.success('Welcome back.');
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Login" description="Sign in to YuviStack to continue your developer journey." />
      <AuthLayout
        title="Welcome back"
        subtitle="Sign in to continue your learning journey"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <div className="pl-3 py-1 border-l text-sm border-[var(--foreground)] text-[var(--foreground)]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest mb-2 text-[var(--foreground)]">
              Email Address
            </label>
            <input
              {...register('email')}
              type="email"
              placeholder="you@example.com"
              className="w-full h-11 px-3 text-sm bg-transparent outline-none transition-colors border border-[var(--border)] rounded focus:border-[var(--foreground)] focus:ring-0 text-[var(--foreground)]"
            />
            {errors.email && (
              <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-widest text-[var(--accent)]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-semibold uppercase tracking-widest text-[var(--foreground)]">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-[11px] font-semibold uppercase tracking-widest hover:underline text-[var(--accent)]"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className="w-full h-11 px-3 pr-10 text-sm bg-transparent outline-none transition-colors border border-[var(--border)] rounded focus:border-[var(--foreground)] focus:ring-0 text-[var(--foreground)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-widest text-[var(--accent)]">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 flex items-center justify-center text-[11px] font-semibold uppercase tracking-widest transition-opacity rounded disabled:opacity-50 bg-[var(--foreground)] text-[var(--background)]"
          >
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[var(--border)] text-center">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--muted-foreground)]">
            New to YuviStack?{' '}
          </span>
          <Link
            to="/register"
            className="text-[11px] font-semibold uppercase tracking-widest hover:underline text-[var(--accent)]"
          >
            Create an account
          </Link>
        </div>
      </AuthLayout>
    </>
  );
}
