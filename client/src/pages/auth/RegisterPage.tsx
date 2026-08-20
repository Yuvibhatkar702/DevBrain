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

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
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
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <div className="pl-3 py-1 border-l text-sm border-[var(--foreground)] text-[var(--foreground)]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest mb-2 text-[var(--foreground)]">
              Full Name
            </label>
            <input
              {...register('name')}
              type="text"
              placeholder="Yuvi Bhatkar"
              autoComplete="name"
              className="w-full h-11 px-3 text-sm bg-transparent outline-none transition-colors border border-[var(--border)] rounded focus:border-[var(--foreground)] focus:ring-0 text-[var(--foreground)]"
            />
            {errors.name && (
              <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-widest text-[var(--accent)]">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest mb-2 text-[var(--foreground)]">
              Email Address
            </label>
            <input
              {...register('email')}
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              className="w-full h-11 px-3 text-sm bg-transparent outline-none transition-colors border border-[var(--border)] rounded focus:border-[var(--foreground)] focus:ring-0 text-[var(--foreground)]"
            />
            {errors.email && (
              <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-widest text-[var(--accent)]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest mb-2 text-[var(--foreground)]">
              Password
            </label>
            <div className="relative">
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 6 characters"
                autoComplete="new-password"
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

          <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--muted-foreground)] leading-relaxed">
            By creating an account, you agree to our Terms of Service and Privacy Policy.
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 flex items-center justify-center text-[11px] font-semibold uppercase tracking-widest transition-opacity rounded disabled:opacity-50 bg-[var(--foreground)] text-[var(--background)]"
          >
            {isSubmitting ? 'Creating account...' : 'Create free account'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[var(--border)] text-center">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--muted-foreground)]">
            Already have an account?{' '}
          </span>
          <Link
            to="/login"
            className="text-[11px] font-semibold uppercase tracking-widest hover:underline text-[var(--accent)]"
          >
            Sign in instead
          </Link>
        </div>
      </AuthLayout>
    </>
  );
}
