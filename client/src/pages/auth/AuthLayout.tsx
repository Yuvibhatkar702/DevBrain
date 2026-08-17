import React from 'react';
import { BrainCircuit, BookOpen, Code2, Zap, Trophy } from 'lucide-react';

const features = [
  { icon: <BookOpen className="h-5 w-5" />, text: 'Structured notes & topics' },
  { icon: <Code2 className="h-5 w-5" />, text: 'Built-in code editor' },
  { icon: <Zap className="h-5 w-5" />, text: 'Spaced repetition revision' },
  { icon: <Trophy className="h-5 w-5" />, text: 'Track streaks & progress' },
];

export default function AuthLayout({
  children,
  title,
  subtitle
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="min-h-screen w-full flex" style={{ background: 'var(--background)' }}>
      {/* ===== LEFT HERO PANEL ===== */}
      <div className="auth-hero hidden lg:flex lg:w-[52%] xl:w-[55%] flex-col relative" style={{ minHeight: '100vh' }}>
        {/* Decorative floating orbs */}
        <div
          className="absolute top-1/4 left-1/3 w-64 h-64 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(129,140,248,0.12) 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-1/3 right-1/4 w-48 h-48 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.08) 0%, transparent 70%)' }}
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col h-full p-10 xl:p-14">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-auto">
            <div
              className="logo-glow h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: '#6366f1' }}
            >
              <BrainCircuit className="h-6 w-6 text-white" />
            </div>
            <span
              className="text-2xl font-extrabold tracking-tight text-white"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              DevBrain
            </span>
          </div>

          {/* Main content */}
          <div className="flex-1 flex flex-col justify-center">


            <h1
              className="text-5xl xl:text-6xl font-extrabold leading-[1.08] tracking-tight mb-6 text-white"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Learn Smarter,
              <br />
              <span style={{ color: '#a5b4fc' }}>Not Harder.</span>
            </h1>

            <p className="text-lg text-slate-300 leading-relaxed mb-10 max-w-md">
              DevBrain is your all-in-one study companion — organize your notes, 
              practice DSA, prep for interviews, and track your progress all in one place.
            </p>

            {/* Feature list */}
            <div className="grid grid-cols-2 gap-3 mb-10">
              {features.map((f, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <span style={{ color: '#a5b4fc' }}>{f.icon}</span>
                  <span className="text-sm text-slate-300 font-medium">{f.text}</span>
                </div>
              ))}
            </div>

            {/* Tagline footer */}
            <div
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <span className="inline-block h-2 w-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-slate-300 font-medium">Your notes. Your code. Your progress.</span>
            </div>
          </div>

          {/* Footer */}
          <div className="text-xs text-slate-500 mt-8">
            © {new Date().getFullYear()} DevBrain. Built for learners.
          </div>
        </div>
      </div>

      {/* ===== RIGHT FORM PANEL ===== */}
      <div
        className="flex-1 flex items-center justify-center p-6 sm:p-8"
        style={{ background: 'var(--background)' }}
      >
        <div className="w-full max-w-[400px]">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div
              className="logo-glow h-10 w-10 rounded-xl flex items-center justify-center"
              style={{ background: '#6366f1' }}
            >
              <BrainCircuit className="h-6 w-6 text-white" />
            </div>
            <span
              className="text-2xl font-extrabold tracking-tight"
              style={{ color: 'var(--foreground)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              DevBrain
            </span>
          </div>

          {/* Card */}
          <div
            className="glass-card p-8"
            style={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              boxShadow: '0 24px 64px -12px rgba(0,0,0,0.12)',
            }}
          >
            <div className="mb-7">
              <h2
                className="text-2xl font-bold mb-1.5 tracking-tight"
                style={{ color: 'var(--foreground)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                {title}
              </h2>
              <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
                {subtitle}
              </p>
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
