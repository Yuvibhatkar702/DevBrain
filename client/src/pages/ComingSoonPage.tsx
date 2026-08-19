import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowLeft, Rocket } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ComingSoonPage() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 h-full flex flex-col items-center justify-center p-6 text-center relative overflow-hidden" style={{ background: 'var(--background)' }}>
      {/* Ambient background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 max-w-md w-full rounded-2xl p-8 shadow-2xl flex flex-col items-center border"
        style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center mb-5 shadow-lg shadow-purple-500/25">
          <Rocket className="w-8 h-8 animate-bounce" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold uppercase tracking-wider mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Coming Soon
        </div>

        <h2 className="text-2xl font-extrabold tracking-tight mb-2" style={{ color: 'var(--foreground)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          Feature Under Development
        </h2>

        <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--muted-foreground)' }}>
          We're crafting an exceptional experience for this section. It will be available in the upcoming YuviStack update!
        </p>

        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-md shadow-purple-500/20 transition-all hover:scale-105 active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </motion.div>
    </div>
  );
}
