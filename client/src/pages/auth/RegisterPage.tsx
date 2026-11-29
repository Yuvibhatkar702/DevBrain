import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import AuthLayout from './AuthLayout';
import toast from 'react-hot-toast';
import { SEO } from '@/components/SEO';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(true);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    if (!agreed) {
      setError('Please accept the Terms of Service and Privacy Policy.');
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      await registerUser(data);
      toast.success('Account created! Welcome to YuviStack.');
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to create account');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Sign Up" description="Create a YuviStack account and master software engineering roadmaps, notes, and machine coding." />
      <AuthLayout
        title="Create your account"
        subtitle="Start your learning journey on YuviStack — it's completely free."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 border-l-2 border-red-500 bg-red-50 text-red-700 text-xs font-medium rounded-r-lg">
              {error}
            </div>
          )}

          <div>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                {...register('name')}
                type="text"
                placeholder="Full Name"
                autoComplete="name"
                className="w-full h-11 pl-10 pr-3.5 text-sm bg-white outline-none transition-colors border border-slate-200 rounded-xl focus:border-[#f59e0b] focus:ring-2 focus:ring-amber-500/15 text-[#0f172b] placeholder:text-slate-400"
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-red-500">{errors.name.message}</p>
            )}
          </div>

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
                placeholder="Password (min. 6 characters)"
                autoComplete="new-password"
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

          <label className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer select-none pt-0.5">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#f97316]"
            />
            <span>
              I agree to the <span className="text-[#f97316] font-medium">Terms of Service</span> and{' '}
              <span className="text-[#f97316] font-medium">Privacy Policy</span>.
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 flex items-center justify-center gap-2 text-sm font-bold rounded-full disabled:opacity-50 bg-gradient-to-r from-[#ffb703] to-[#f97316] hover:from-[#f97316] hover:to-[#ffb703] text-white shadow-md shadow-orange-500/25 transition-all cursor-pointer"
          >
            {isSubmitting ? 'Creating account...' : <>Create Free Account <ArrowRight className="h-4 w-4" /></>}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-bold text-[#f97316] hover:underline"
          >
            Sign In Instead
          </Link>
        </div>
      </AuthLayout>
    </>
  );
}
