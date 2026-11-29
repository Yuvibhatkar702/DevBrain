import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  FileText,
  FileUp,
  Flame,
  FolderKanban,
  Globe,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Map,
  Mic2,
  PlayCircle,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Users,
  BarChart3,
} from 'lucide-react';
import { SEO } from '@/components/SEO';
import { BrandLogo } from '@/components/BrandLogo';

export default function LandingPage() {
  const [featuresOpen, setFeaturesOpen] = useState(false);

  const featureStrip = [
    { icon: <Map className="h-5 w-5 text-[#2563eb]" />, label: 'Learning\nRoadmaps' },
    { icon: <FileText className="h-5 w-5 text-[#7c3aed]" />, label: 'Study\nNotes' },
    { icon: <Code2 className="h-5 w-5 text-[#0f172b]" />, label: 'Code Editor\n& Runner' },
    { icon: <Sparkles className="h-5 w-5 text-[#ec4899]" />, label: 'DEVI AI\nTutor' },
    { icon: <Layers className="h-5 w-5 text-[#2563eb]" />, label: 'DSA\nTracker' },
    { icon: <Users className="h-5 w-5 text-[#2563eb]" />, label: 'Interview\nPreparation' },
    { icon: <RefreshCw className="h-5 w-5 text-[#16a34a]" />, label: 'Spaced\nRevision' },
    { icon: <BarChart3 className="h-5 w-5 text-[#2563eb]" />, label: 'Progress\nAnalytics' },
  ];

  const featureDropdownItems = [
    { icon: <BookOpen className="h-4 w-4 text-[#2563eb]" />, title: 'Roadmaps & Notes', desc: '124+ React topics & rich editor' },
    { icon: <Code2 className="h-4 w-4 text-[#f59e0b]" />, title: 'Monaco Code Runner', desc: 'Run JS & HTML inside notes' },
    { icon: <FileUp className="h-4 w-4 text-[#2563eb]" />, title: 'PDF to Smart Notes', desc: 'Convert slides to flashcards' },
    { icon: <Mic2 className="h-4 w-4 text-[#f59e0b]" />, title: 'DEVI Mock Interview', desc: 'Scored /10 AI interview prep' },
  ];

  const coreTools = [
    {
      icon: <BookOpen className="h-5 w-5" />,
      tone: 'blue',
      title: 'Roadmaps & Rich Notes',
      desc: 'Follow structured phases with rich-text notes, progress tracking, and a starter React roadmap.',
    },
    {
      icon: <Code2 className="h-5 w-5" />,
      tone: 'amber',
      title: 'Monaco Code Runner',
      desc: 'Write code next to your notes and run JavaScript or HTML previews directly inside the workspace.',
    },
    {
      icon: <FileUp className="h-5 w-5" />,
      tone: 'blue',
      title: 'PDF to Smart Notes',
      desc: 'Upload college PDFs or slides to generate structured notes, summaries, exam questions, and flashcards.',
    },
    {
      icon: <Mic2 className="h-5 w-5" />,
      tone: 'amber',
      title: 'DEVI AI, DSA & Streaks',
      desc: 'Practice AI mock interviews, take 5-question topic quizzes, track DSA, and earn XP streaks.',
    },
  ];

  return (
    <>
      <SEO
        title="YuviStack — Study Smarter. Code Better. Stay Organized."
        description="A simple, all-in-one study platform for coding students: roadmaps, notes, code runner, PDF smart notes, DSA tracker, and DEVI AI."
      />
      <div className="min-h-screen bg-white text-[#0f172b] flex flex-col">
        {/* TOP NAVBAR */}
        <header className="sticky top-0 z-50 h-16 bg-white/95 backdrop-blur-md border-b border-slate-100">
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-8 flex items-center justify-between">
            {/* Brand */}
            <Link to="/" className="flex items-center shrink-0">
              <BrandLogo size="md" showTagline />
            </Link>

            {/* Center Links */}
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-700">
              <div
                className="relative"
                onMouseEnter={() => setFeaturesOpen(true)}
                onMouseLeave={() => setFeaturesOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setFeaturesOpen(o => !o)}
                  className="inline-flex items-center gap-1 py-2 hover:text-[#2563eb] transition-colors cursor-pointer"
                >
                  Features <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>
                {featuresOpen && (
                  <div className="absolute left-0 top-full pt-1 w-72 z-50">
                    <div className="rounded-2xl bg-white border border-slate-100 shadow-xl p-2 space-y-1">
                      {featureDropdownItems.map(item => (
                        <a
                          key={item.title}
                          href="#features"
                          onClick={() => setFeaturesOpen(false)}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                          <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                            {item.icon}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-[#0f172b]">{item.title}</div>
                            <div className="text-[11px] text-slate-500">{item.desc}</div>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <a href="#how-it-works" className="py-2 hover:text-[#2563eb] transition-colors">
                How It Works
              </a>
              <a href="#about" className="py-2 hover:text-[#2563eb] transition-colors">
                About
              </a>
            </nav>

            {/* Right Auth Actions */}
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ffcc00] to-[#ff9900] hover:from-[#ff9900] hover:to-[#ffcc00] text-[#0f172b] text-xs sm:text-sm font-bold shadow-sm shadow-orange-500/20 transition-all"
              >
                Start Free <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1">
          {/* HERO SECTION */}
          <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-8 md:pt-14 md:pb-10">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left Copy Column */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#eef2ff] border border-[#dbeafe] text-[#2563eb] text-xs font-semibold">
                  <GraduationCap className="h-4 w-4" /> Built for Students &amp; Developers
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#0f172b] leading-[1.1] tracking-tight">
                  Study smarter.
                  <br />
                  Code better.
                  <br />
                  <span className="relative inline-block text-[#f59e0b]">
                    Stay organized.
                    <svg
                      viewBox="0 0 260 14"
                      fill="none"
                      className="w-full h-3 -mt-1 text-[#fb923c]"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M3 10C65 3 185 2 257 9"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h1>

                <p className="text-base text-slate-600 leading-relaxed max-w-lg">
                  From your first line of code to your next technical interview. Keep your notes, roadmaps, coding practice and AI tutor together in one workspace.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-gradient-to-r from-[#ffcc00] to-[#ff9900] hover:from-[#ff9900] hover:to-[#ffcc00] text-[#0f172b] text-sm font-bold shadow-md shadow-orange-500/20 hover:-translate-y-0.5 transition-all"
                  >
                    Get Started — It&apos;s Free <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href="#features"
                    className="inline-flex items-center gap-2 h-12 px-5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
                  >
                    <PlayCircle className="h-4 w-4 text-slate-600" /> Explore Features
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-medium text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> 100% Free
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> All-in-One Workspace
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" /> Learn at your own pace
                  </span>
                </div>
              </div>

              {/* Right Laptop App Preview Mockup */}
              <div className="lg:col-span-6 relative">
                {/* Soft Background Blob */}
                <div className="absolute -inset-4 bg-gradient-to-tr from-blue-100/70 via-sky-50/60 to-amber-50/40 rounded-[48px] -rotate-2 blur-xs pointer-events-none" />

                {/* Accent Spark Lines Top-Left of Laptop */}
                <div className="relative mx-auto max-w-[560px]">
                  <svg
                    viewBox="0 0 40 40"
                    className="hidden sm:block absolute -left-6 -top-5 h-9 w-9 text-[#f59e0b]"
                    fill="none"
                  >
                    <path d="M18 32L6 26M23 24L14 11M31 20L30 6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>

                  {/* Laptop Screen Frame */}
                  <div className="rounded-t-2xl border-[9px] border-[#1e293b] bg-white shadow-2xl overflow-hidden">
                    <div className="grid grid-cols-12 min-h-[290px] sm:min-h-[320px]">
                      {/* Mini Dark Sidebar */}
                      <div className="col-span-4 bg-[#0f172b] text-slate-300 p-3 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="text-sm font-extrabold text-white px-2 pt-0.5">
                            Yuvi<span className="text-[#f59e0b]">Stack</span>
                          </div>
                          <div className="space-y-1 text-[11px]">
                            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#2563eb] text-white font-semibold">
                              <LayoutDashboard className="h-3.5 w-3.5" /> Dashboard
                            </div>
                            {[
                              { icon: <BookOpen className="h-3.5 w-3.5" />, name: 'Technologies' },
                              { icon: <Code2 className="h-3.5 w-3.5" />, name: 'DSA Tracker' },
                              { icon: <Mic2 className="h-3.5 w-3.5" />, name: 'Interview Prep' },
                              { icon: <RefreshCw className="h-3.5 w-3.5" />, name: 'Revision' },
                              { icon: <Globe className="h-3.5 w-3.5" />, name: 'Resources' },
                              { icon: <FolderKanban className="h-3.5 w-3.5" />, name: 'Projects' },
                            ].map(nav => (
                              <div key={nav.name} className="flex items-center gap-2 px-2.5 py-1 rounded-lg text-slate-400">
                                {nav.icon}
                                <span className="truncate">{nav.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Mini White Dashboard Canvas */}
                      <div className="col-span-8 bg-[#f8fafc] p-3.5 sm:p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-bold text-[#0f172b]">Welcome back! 👋</div>
                            <div className="text-[10px] text-slate-500">Continue your learning journey.</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Bell className="h-3.5 w-3.5 text-slate-400" />
                            <div className="h-6 w-6 rounded-full bg-[#2563eb] text-white text-[10px] font-bold flex items-center justify-center">
                              R
                            </div>
                          </div>
                        </div>

                        {/* Mini 3 Stat Cards */}
                        <div className="grid grid-cols-3 gap-2">
                          <div className="rounded-xl bg-white border border-slate-200/80 p-2 flex items-center gap-1.5 shadow-2xs">
                            <Clock className="h-3.5 w-3.5 text-[#2563eb] shrink-0" />
                            <div>
                              <div className="text-xs font-extrabold text-[#0f172b]">48h</div>
                              <div className="text-[9px] text-slate-500">Study Time</div>
                            </div>
                          </div>
                          <div className="rounded-xl bg-white border border-slate-200/80 p-2 flex items-center gap-1.5 shadow-2xs">
                            <Flame className="h-3.5 w-3.5 text-[#f59e0b] shrink-0" />
                            <div>
                              <div className="text-xs font-extrabold text-[#0f172b]">12</div>
                              <div className="text-[9px] text-slate-500">Day Streak</div>
                            </div>
                          </div>
                          <div className="rounded-xl bg-white border border-slate-200/80 p-2 flex items-center gap-1.5 shadow-2xs">
                            <TrendingUp className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                            <div>
                              <div className="text-xs font-extrabold text-[#0f172b]">64%</div>
                              <div className="text-[9px] text-slate-500">Progress</div>
                            </div>
                          </div>
                        </div>

                        {/* React Mastery Roadmap Progress Card */}
                        <div className="rounded-xl bg-white border border-slate-200/80 p-3 space-y-2 shadow-2xs">
                          <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded-lg bg-[#eff6ff] text-[#2563eb] flex items-center justify-center font-bold text-xs shrink-0">
                              ⚛
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#0f172b] truncate">React Mastery Roadmap</div>
                              <div className="text-[10px] text-slate-500">79 of 124 topics completed</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className="h-full w-[64%] rounded-full bg-[#2563eb]" />
                            </div>
                            <span className="text-[10px] font-bold text-slate-600">64%</span>
                          </div>
                        </div>

                        {/* Continue Learning Row */}
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold text-[#0f172b]">Continue Learning</div>
                          <div className="rounded-xl bg-white border border-slate-200/80 px-3 py-2 flex items-center justify-between shadow-2xs">
                            <div className="flex items-center gap-2">
                              <FileText className="h-3.5 w-3.5 text-slate-400" />
                              <span className="text-[11px] font-medium text-slate-700">React Hooks &amp; Lifecycle</span>
                            </div>
                            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Laptop Metallic Base */}
                  <div className="mx-auto w-[104%] -ml-[2%] h-3.5 bg-gradient-to-b from-slate-300 to-slate-400 rounded-b-xl relative shadow-md">
                    <div className="w-16 h-1 bg-slate-500/50 rounded-b-md mx-auto" />
                  </div>
                </div>
              </div>
            </div>

            {/* 8-ICON FEATURE STRIP BAR */}
            <div className="mt-10 rounded-2xl bg-[#f1f5f9]/85 border border-slate-200/70 px-4 py-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
              {featureStrip.map(item => (
                <a
                  key={item.label}
                  href="#features"
                  className="flex flex-col items-center text-center gap-2 group"
                >
                  <div className="h-10 w-10 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center group-hover:-translate-y-0.5 transition-transform">
                    {item.icon}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700 whitespace-pre-line leading-tight">
                    {item.label}
                  </span>
                </a>
              ))}
            </div>
          </section>

          {/* CORE STUDY TOOLS */}
          <section id="features" className="bg-[#f8fafc] border-t border-slate-100 py-14">
            <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
              <div className="text-center max-w-xl mx-auto space-y-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172b]">
                  Built for Everyday{' '}
                  <span className="text-[#f59e0b]">Student Study</span>
                </h2>
                <p className="text-sm text-slate-600">
                  Only the tools you actually need—clean, fast, and distraction-free.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {coreTools.map(tool => (
                  <div
                    key={tool.title}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
                  >
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                        tool.tone === 'amber'
                          ? 'bg-[#fff7ed] text-[#f05100] border border-[#ffd7a8]'
                          : 'bg-[#eff6ff] text-[#2563eb] border border-[#dbeafe]'
                      }`}
                    >
                      {tool.icon}
                    </div>
                    <h3 className="text-[15px] font-bold text-[#0f172b]">{tool.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{tool.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* HOW IT WORKS */}
          <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-8 py-14">
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { step: '01', title: 'Pick or Import a Roadmap', desc: 'Start with the pre-loaded React roadmap or paste any college syllabus in seconds.' },
                { step: '02', title: 'Study, Code & Upload PDFs', desc: 'Write notes, run JS/HTML in the Monaco runner, or convert lecture PDFs to flashcards.' },
                { step: '03', title: 'Test & Crack Placements', desc: 'Take 5-MCQ recall quizzes, practice AI mock interviews, and build your daily XP streak.' },
              ].map(item => (
                <div key={item.step} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2 shadow-2xs">
                  <span className="text-xs font-extrabold text-[#2563eb] tracking-wider">STEP {item.step}</span>
                  <h3 className="text-base font-bold text-[#0f172b]">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer id="about" className="bg-[#f4f5f7] border-t border-slate-200 py-7 px-4 sm:px-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
            <Link to="/" className="flex items-center">
              <BrandLogo size="sm" showTagline />
            </Link>
            <div className="flex gap-5">
              <Link to="/login" className="hover:text-[#0f172b]">Sign In</Link>
              <Link to="/register" className="hover:text-[#0f172b]">Start Free</Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
