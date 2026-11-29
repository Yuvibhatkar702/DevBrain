import React from 'react';
import { Link } from 'react-router-dom';
import { Code2, FileText, GitBranch, GraduationCap, Sparkles } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

export default function AuthLayout({
  children,
  title,
  subtitle
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  const highlights = [
    {
      icon: <GitBranch className="h-4 w-4 text-blue-400" />,
      bg: 'bg-blue-500/20 border-blue-400/20',
      title: 'Pre-loaded Roadmaps',
      desc: 'Structured, step-by-step learning',
    },
    {
      icon: <Code2 className="h-4 w-4 text-emerald-400" />,
      bg: 'bg-emerald-500/20 border-emerald-400/20',
      title: 'Monaco Code Runner',
      desc: 'Write, run and test code instantly',
    },
    {
      icon: <FileText className="h-4 w-4 text-rose-400" />,
      bg: 'bg-rose-500/20 border-rose-400/20',
      title: 'PDF to Smart Notes',
      desc: 'Convert PDFs into clean notes',
    },
    {
      icon: <Sparkles className="h-4 w-4 text-purple-400" />,
      bg: 'bg-purple-500/20 border-purple-400/20',
      title: 'DEVI AI Mock Interviewer',
      desc: 'Practice interviews & get instant feedback',
    },
  ];

  return (
    <div className="min-h-screen w-full flex bg-[#f8fafc] relative overflow-hidden">
      {/* LEFT DARK NAVY HERO PANEL WITH CURVED ORANGE ACCENT */}
      <div className="hidden lg:flex lg:w-[54%] relative flex-col justify-between p-12 xl:p-14 bg-gradient-to-br from-[#061227] via-[#0b1c3b] to-[#11264d] text-white overflow-hidden">
        {/* Sweeping Orange Curve Edge */}
        <svg
          viewBox="0 0 180 900"
          preserveAspectRatio="none"
          className="absolute right-0 top-0 h-full w-32 xl:w-44 pointer-events-none"
        >
          <path d="M180,0 L180,900 L45,900 C150,620 140,260 0,0 Z" fill="#f8fafc" />
          <path
            d="M0,0 C140,260 150,620 45,900"
            fill="none"
            stroke="url(#orangeArc)"
            strokeWidth="28"
          />
          <defs>
            <linearGradient id="orangeArc" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffcc00" />
              <stop offset="55%" stopColor="#ff8800" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>
        </svg>

        {/* Subtle Ambient Glow */}
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center w-fit">
            <BrandLogo size="md" showTagline darkBg />
          </Link>
        </div>

        {/* Hero Copy + Feature List (No laptop/book/plant/pen) */}
        <div className="relative z-10 max-w-lg space-y-6 my-auto py-8 pr-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[#fbbf24] text-xs font-semibold">
            <GraduationCap className="h-3.5 w-3.5" /> Free Student Learning Platform
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl xl:text-[46px] font-extrabold leading-[1.12] tracking-tight text-white">
              One Simple Workspace for{' '}
              <span className="relative inline-block text-[#ff9f1c]">
                Coding, Notes &amp; Placements
                <svg
                  viewBox="0 0 320 12"
                  fill="none"
                  className="w-full h-2.5 mt-0.5 text-[#ff8800]"
                  preserveAspectRatio="none"
                >
                  <path d="M2 8C95 2 225 2 318 8" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              Everything you need to learn, practice and get placement ready — in one place.
            </p>
          </div>

          <div className="space-y-3.5 pt-2">
            {highlights.map(item => (
              <div key={item.title} className="flex items-center gap-3.5">
                <div className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 ${item.bg}`}>
                  {item.icon}
                </div>
                <div>
                  <div className="text-sm font-bold text-white leading-tight">{item.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Student Pill */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex -space-x-2">
            {['R', 'A', 'P'].map((letter, idx) => (
              <div
                key={letter}
                className={`h-7 w-7 rounded-full border-2 border-[#0b1c3b] text-[10px] font-bold flex items-center justify-center text-white ${
                  idx === 0 ? 'bg-blue-500' : idx === 1 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              >
                {letter}
              </div>
            ))}
          </div>
          <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-slate-200">
            Join <strong className="text-[#fbbf24]">100+ Students</strong>
          </span>
        </div>
      </div>

      {/* RIGHT FORM CARD */}
      <div className="flex-1 flex flex-col justify-center items-center p-5 sm:p-10 relative z-10">
        <div className="w-full max-w-[430px] rounded-3xl border border-slate-200/80 bg-white p-7 sm:p-9 shadow-xl shadow-slate-200/60">
          {/* Mobile Brand Logo */}
          <div className="lg:hidden mb-6 flex items-center justify-center border-b border-slate-100 pb-5">
            <Link to="/" className="inline-flex items-center">
              <BrandLogo size="sm" showTagline />
            </Link>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f172b] tracking-tight">{title}</h2>
            <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
