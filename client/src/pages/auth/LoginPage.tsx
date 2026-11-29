import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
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
        subtitle="Sign in to open your study notebook."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <div role="alert" className="px-3.5 py-2.5 border-l-2 border-red-500 bg-red-50 text-red-700 text-xs font-medium rounded-r-lg">
              {error}
            </div>
          )}

          <div>
            <label className="account-label" htmlFor="account-email">Email address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="account-email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "error-email" : undefined}
                {...register('email')}
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                className="account-input"
              />
            </div>
            {errors.email && (
              <p id="error-email" className="mt-1 text-xs font-medium text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="account-label" htmlFor="account-password">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="account-password" aria-invalid={!!errors.password} aria-describedby={errors.password ? "error-password" : undefined}
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                autoComplete="current-password"
                className="account-input"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors text-slate-400 hover:text-[#0f172b]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p id="error-password" className="mt-1 text-xs font-medium text-red-500">{errors.password.message}</p>
            )}
          </div>

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="account-submit"
          >
            {isSubmitting ? 'Signing In...' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-border text-center text-xs text-muted-foreground">
          New to YuviStack?{' '}
          <Link
            to="/register"
            className="font-bold text-primary hover:underline"
          >
            Create an Account
          </Link>
        </div>
      </AuthLayout>
    </>
  );
}
