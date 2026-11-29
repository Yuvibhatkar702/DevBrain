import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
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
        subtitle="Save your notes, track practice, and return to your subjects."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <div role="alert" className="px-3.5 py-2.5 border-l-2 border-red-500 bg-red-50 text-red-700 text-xs font-medium rounded-r-lg">
              {error}
            </div>
          )}

          <div>
            <label className="account-label" htmlFor="account-name">Full name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="account-name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "error-name" : undefined}
                {...register('name')}
                type="text"
                placeholder="Full Name"
                autoComplete="name"
                className="account-input"
              />
            </div>
            {errors.name && (
              <p id="error-name" className="mt-1 text-xs font-medium text-red-500">{errors.name.message}</p>
            )}
          </div>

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
                placeholder="Password (min. 6 characters)"
                autoComplete="new-password"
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

          <label className="flex items-center gap-2.5 text-xs text-muted-foreground cursor-pointer select-none pt-0.5">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-primary"
            />
            <span>
              I agree to the <span className="text-primary font-medium">Terms of Service</span> and{' '}
              <span className="text-primary font-medium">Privacy Policy</span>.
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="account-submit"
          >
            {isSubmitting ? 'Creating account...' : 'Create my account'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-border text-center text-xs text-muted-foreground">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-bold text-primary hover:underline"
          >
            Sign In Instead
          </Link>
        </div>
      </AuthLayout>
    </>
  );
}
