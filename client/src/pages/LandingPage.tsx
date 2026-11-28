import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Code2, Sparkles, Flame, ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import { SEO } from '@/components/SEO';

export default function LandingPage() {
  const features = [
    {
      icon: <Layers className="h-5 w-5" />,
      title: 'Structured Roadmaps & Notes',
      desc: 'Organize React, Node.js, OS, and DSA phase-by-phase with clean rich-text notes instead of scattered docs.',
    },
    {
      icon: <Code2 className="h-5 w-5" />,
      title: 'Side-by-Side Monaco Code Runner',
      desc: 'Write, save, and run code examples right next to your syllabus notes—no switching between 10 tabs.',
    },
    {
      icon: <Sparkles className="h-5 w-5" />,
      title: 'DEVI AI Mentor Built In',
      desc: 'Ask doubts on the exact topic you are studying and insert interview-ready notes in one click.',
    },
    {
      icon: <Flame className="h-5 w-5" />,
      title: 'DSA, Interview Prep & Streaks',
      desc: 'Track solved problems, spaced-repetition reviews, daily study hours, and placement readiness on one dashboard.',
    },
  ];

  return (
    <>
      <SEO
        title="YuviStack — All-in-One Developer Study Platform"
        description="Replace 20 messy browser tabs. Master React, DSA, and Interview Prep with structured roadmaps, notes, Monaco code runner, and DEVI AI Tutor."
      />
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        {/* Top Nav */}
        <header className="border-b border-border/60 sticky top-0 z-30 bg-background/85 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded bg-foreground text-background flex items-center justify-center font-serif font-bold text-lg">
                Y
              </div>
              <span className="text-xl font-bold tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                YuviStack
              </span>
            </Link>

            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2.5 rounded bg-foreground text-background text-xs font-semibold uppercase tracking-wider hover:bg-foreground/90 transition-colors"
              >
                Start Free
              </Link>
            </div>
          </div>
        </header>

        {/* Hero */}
        <main className="flex-1">
          <section className="max-w-5xl mx-auto px-6 pt-16 pb-20 md:pt-24 md:pb-28 text-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-border bg-muted/50 text-xs font-medium text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-foreground" /> 100% Free Workspace for Coding Students
              </div>

              <h1
                className="text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight leading-[1.1] max-w-3xl mx-auto"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Stop studying across 20 messy tabs. Keep everything in one place.
              </h1>

              <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Notes in Notion, code in VS Code, DSA in spreadsheets, doubts in another AI tab—YuviStack brings your syllabus, code editor, DEVI AI mentor, and placement prep into one calm workspace.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded bg-foreground text-background text-xs font-semibold uppercase tracking-wider hover:bg-foreground/90 transition-all"
                >
                  Create Free Account <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded border border-border text-xs font-semibold uppercase tracking-wider hover:bg-muted transition-all"
                >
                  Sign In to Workspace
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-green-600" /> Pre-loaded React Roadmap (124+ topics)</span>
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-green-600" /> Built-in Code Editor & Runner</span>
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-green-600" /> No credit card required</span>
              </div>
            </motion.div>
          </section>

          {/* Features */}
          <section className="max-w-6xl mx-auto px-6 pb-24">
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {features.map((f, idx) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="rounded-xl border border-border bg-card p-6 space-y-3 shadow-sm"
                >
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center text-foreground">
                    {f.icon}
                  </div>
                  <h2 className="font-semibold text-base">{f.title}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-border/60 py-8 px-6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              <span>YuviStack — Built for engineering students & self-taught developers.</span>
            </div>
            <div className="flex gap-4">
              <Link to="/login" className="hover:text-foreground">Login</Link>
              <Link to="/register" className="hover:text-foreground">Sign Up</Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
