import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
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
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 border-l-2 border-red-500 bg-red-50 text-red-700 text-xs font-medium rounded-r-lg">
              {error}
            </div>
          )}

          <div>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                {...register('email')}
                type="email"
                placeholder="Email Address"
                autoComplete="email"
                className="w-full h-11 pl-10 pr-3.5 text-sm bg-white outline-none transition-colors border border-slate-200 rounded-xl focus:border-[#f59e0b] focus:ring-2 focus:ring-amber-500/15 text-[#0f172b] placeholder:text-slate-400"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                autoComplete="current-password"
                className="w-full h-11 pl-10 pr-10 text-sm bg-white outline-none transition-colors border border-slate-200 rounded-xl focus:border-[#f59e0b] focus:ring-2 focus:ring-amber-500/15 text-[#0f172b] placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors text-slate-400 hover:text-[#0f172b]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs font-medium text-red-500">{errors.password.message}</p>
            )}
          </div>

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-[#f97316] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 flex items-center justify-center gap-2 text-sm font-bold rounded-full disabled:opacity-50 bg-gradient-to-r from-[#ffb703] to-[#f97316] hover:from-[#f97316] hover:to-[#ffb703] text-white shadow-md shadow-orange-500/25 transition-all cursor-pointer"
          >
            {isSubmitting ? 'Signing In...' : <>Sign In <ArrowRight className="h-4 w-4" /></>}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500">
          New to YuviStack?{' '}
          <Link
            to="/register"
            className="font-bold text-[#f97316] hover:underline"
          >
            Create an Account
          </Link>
        </div>
      </AuthLayout>
    </>
  );
}
