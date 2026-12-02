import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles, UploadCloud, CheckCircle2, ChevronDown, ChevronRight, Layers, FileText, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface ParsedPhase {
  title: string;
  topics: string[];
}

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (text: string) => Promise<void>;
  isLoading?: boolean;
  subjectName?: string;
}

export function parseClientSyllabus(rawText: string): ParsedPhase[] {
  const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const phases: ParsedPhase[] = [];

  let currentPhaseTitle = '';
  let currentTopics: string[] = [];

  const isPhaseHeader = (line: string): boolean => {
    const lower = line.toLowerCase();
    return (
      lower.startsWith('phase') ||
      lower.startsWith('module') ||
      lower.startsWith('section') ||
      lower.startsWith('part') ||
      lower.startsWith('day') ||
      lower.startsWith('week') ||
      lower.startsWith('chapter') ||
      line.startsWith('#') ||
      line.startsWith('🔥') ||
      line.startsWith('🏆') ||
      line.startsWith('💻') ||
      line.startsWith('⚡') ||
      line.startsWith('🚀') ||
      (line.endsWith(':') && line.length < 60)
    );
  };

  const cleanTopicName = (line: string): string => {
    return line
      .replace(/^[-*+•]\s*/, '')
      .replace(/^\d+[\.\)]\s*/, '')
      .replace(/^#{1,6}\s*/, '')
      .trim();
  };

  for (const line of lines) {
    if (isPhaseHeader(line)) {
      if (currentPhaseTitle || currentTopics.length > 0) {
        phases.push({
          title: currentPhaseTitle || `Phase ${phases.length + 1}`,
          topics: currentTopics
        });
        currentTopics = [];
      }
      currentPhaseTitle = line.replace(/^#{1,6}\s*/, '').trim();
    } else {
      const cleaned = cleanTopicName(line);
      if (cleaned) {
        currentTopics.push(cleaned);
      }
    }
  }

  if (currentPhaseTitle || currentTopics.length > 0) {
    phases.push({
      title: currentPhaseTitle || `Phase ${phases.length + 1}`,
      topics: currentTopics
    });
  }

  return phases.filter(p => p.topics.length > 0 || p.title.length > 0);
}

export const BulkImportModal: React.FC<BulkImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
  isLoading = false,
  subjectName = 'Subject'
}) => {
  const [text, setText] = useState('');
  const [showPreview, setShowPreview] = useState(true);

  const parsedPhases = useMemo(() => {
    return parseClientSyllabus(text);
  }, [text]);

  const totalTopics = useMemo(() => {
    return parsedPhases.reduce((acc, p) => acc + p.topics.length, 0);
  }, [parsedPhases]);

  if (!isOpen) return null;

  const handleImportSubmit = async () => {
    if (!text.trim()) return;
    await onImport(text);
    setText('');
    onClose();
  };

  const insertSample = () => {
    setText(`PHASE 1: Core Fundamentals
What is ${subjectName}?
Architecture & Mental Models
Getting Started & Environment Setup
Basic Concepts & Syntax

PHASE 2: Advanced Topics & Deep Dive
Deep Dive & Internal Working
Performance Optimization & Best Practices
State Management & Complex Patterns

PHASE 3: Real-World Coding & Interview Questions
Top 20 Interview Questions
Building a Mini Project from Scratch
Common Gotchas and Debugging Techniques`);
  };

  const modal = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 border-b border-border/80 flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-purple-500/20">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                Paste & Import Syllabus
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 font-semibold border border-purple-500/20">
                  Auto-Parser
                </span>
              </h2>
              <p className="text-xs text-muted-foreground">
                Paste any text with phases and topics — YuviStack creates all modules and notes automatically!
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto custom-scrollbar flex-1 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-purple-500" /> Paste your Syllabus Text
            </label>
            <button
              type="button"
              onClick={insertSample}
              className="text-xs font-medium text-purple-400 hover:text-purple-300 hover:underline flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" /> Load Sample Format
            </button>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Paste syllabus here, for example:\n\nPHASE 1: Core Concepts\nWhat is ${subjectName}?\nBasic Setup\nKey Principles\n\nPHASE 2: Advanced Topics\nCustom Hooks & Utilities\nPerformance Optimization\n\nPHASE 3: Interview Q&A\nTop Coding Problems`}
            className="w-full h-44 p-3.5 rounded-xl bg-background border border-border focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none text-sm text-foreground placeholder:text-muted-foreground/60 resize-none font-mono custom-scrollbar transition-all"
          />

          {/* Live Auto-Parse Preview */}
          {text.trim().length > 0 && (
            <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-3.5 flex flex-col gap-2.5">
              <div
                className="flex items-center justify-between cursor-pointer select-none"
                onClick={() => setShowPreview(!showPreview)}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-foreground">
                    Parsed: <span className="text-purple-400 font-extrabold">{parsedPhases.length} Phases</span> & <span className="text-indigo-400 font-extrabold">{totalTopics} Topics</span>
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground font-medium">
                  {showPreview ? 'Hide preview' : 'Show preview'}
                  {showPreview ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </div>
              </div>

              {showPreview && (
                <div className="max-h-40 overflow-y-auto custom-scrollbar flex flex-col gap-2 mt-1 pt-2 border-t border-purple-500/10">
                  {parsedPhases.map((phase, idx) => (
                    <div key={idx} className="bg-background/80 rounded-lg p-2.5 border border-border/60">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-purple-300 mb-1">
                        <Layers className="w-3.5 h-3.5 text-purple-400" />
                        {phase.title} ({phase.topics.length} topics)
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {phase.topics.map((top, tIdx) => (
                          <span
                            key={tIdx}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground border border-border/40"
                          >
                            {top}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 px-5 border-t border-border/80 bg-muted/20 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleImportSubmit}
            disabled={!text.trim() || totalTopics === 0 || isLoading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-40 text-white text-xs font-bold shadow-md shadow-purple-500/20 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Importing...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" /> Import {totalTopics} Topics
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
};
