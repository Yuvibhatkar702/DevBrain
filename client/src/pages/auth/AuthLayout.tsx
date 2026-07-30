import React from 'react';
import { BrainCircuit, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AuthLayout({ children, title, subtitle }: { children: React.ReactNode, title: string, subtitle: string }) {
  return (
    <div className="min-h-screen w-full flex bg-background">
      {/* Left panel - Branding / Decorative */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-muted border-r border-border">
        {/* Content */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center">
            <BrainCircuit className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-foreground">DevBrain</span>
        </div>

        <div className="max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h1 className="text-5xl font-bold text-foreground mb-6 leading-tight">
              Master your <br/>
              <span className="text-primary">development</span> journey.
            </h1>
            <p className="text-lg text-muted-foreground font-light leading-relaxed mb-8">
              Your intelligent, unified hub for learning, tracking, and excelling in modern software engineering.
            </p>
            
            <div className="flex items-center gap-4 text-sm text-foreground bg-background rounded-2xl p-4 border border-border w-fit shadow-sm">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="font-medium">AI-Powered Learning Paths & Tracking</span>
            </div>
          </motion.div>
        </div>

        <div className="text-muted-foreground text-sm font-medium">
          &copy; {new Date().getFullYear()} DevBrain Inc. All rights reserved.
        </div>
      </div>

      {/* Right panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, type: 'spring', bounce: 0.4 }}
            className="bg-card border border-border shadow-lg rounded-2xl p-8 sm:p-10"
          >
            <div className="mb-8 text-center lg:text-left">
              {/* Mobile Logo */}
              <div className="lg:hidden flex items-center justify-center gap-2 mb-6">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <BrainCircuit className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold tracking-tight text-foreground">DevBrain</span>
              </div>
              
              <h2 className="text-3xl font-bold tracking-tight mb-2 text-foreground">{title}</h2>
              <p className="text-muted-foreground">{subtitle}</p>
            </div>
            
            {children}
            
          </motion.div>
        </div>
      </div>
    </div>
  );
}
