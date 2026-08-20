import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowLeft, Rocket } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ComingSoonPage() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 h-full flex flex-col items-center justify-center p-6 text-center relative overflow-hidden bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-md w-full rounded p-12 shadow-sm flex flex-col items-center border border-border bg-card"
      >
        <div className="mb-6 flex items-center justify-center text-foreground">
          <Rocket className="w-8 h-8" strokeWidth={1} />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-muted text-foreground text-xs font-semibold uppercase tracking-wider mb-6">
          <Sparkles className="w-3.5 h-3.5" /> Coming Soon
        </div>

        <h1 className="text-4xl font-normal mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
          Feature Under Development
        </h1>

        <p className="text-sm leading-relaxed mb-8 text-muted-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
          We're crafting an exceptional experience for this section. It will be available in the upcoming YuviStack update!
        </p>

        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-foreground text-background text-xs uppercase tracking-wider font-semibold transition-all hover:bg-foreground/90 active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </motion.div>
    </div>
  );
}
