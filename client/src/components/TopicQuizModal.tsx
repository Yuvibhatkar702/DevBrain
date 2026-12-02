import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Sparkles, CheckCircle2, XCircle, RotateCcw, Loader2, X, Brain } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Badge } from '@/components/ui';
import api from '@/lib/api';

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface TopicQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  topicTitle: string;
  subjectName?: string;
  notes?: string;
}

export function TopicQuizModal({ isOpen, onClose, topicTitle, subjectName, notes }: TopicQuizModalProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const generateQuizMutation = useMutation({
    mutationFn: async () => {
      const res: any = await api.post('/ai/topic-quiz', {
        topicTitle,
        subjectName,
        notes,
      });
      return res.data?.questions || [];
    },
    onSuccess: (qs: QuizQuestion[]) => {
      setQuestions(qs);
      setCurrentIndex(0);
      setSelectedOption(null);
      setScore(0);
      setIsFinished(false);
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to generate quiz');
    },
  });

  useEffect(() => {
    if (isOpen && topicTitle) {
      generateQuizMutation.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, topicTitle]);

  if (!isOpen) return null;

  const activeQ = questions[currentIndex];

  const handleSelect = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    if (idx === activeQ.correctIndex) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(i => i + 1);
      setSelectedOption(null);
    } else {
      setIsFinished(true);
    }
  };

  const modal = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl rounded-2xl border bg-background p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <div>
              <h2 className="font-bold text-base">Active Recall Quiz</h2>
              <p className="text-xs text-muted-foreground">{topicTitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        {generateQuizMutation.isPending ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-muted-foreground">
            <Loader2 className="h-7 w-7 animate-spin" />
            <p className="text-sm">DEVI is creating 5 quick recall questions from your topic...</p>
          </div>
        ) : questions.length === 0 ? (
          <div className="py-12 text-center space-y-4">
            <p className="text-sm text-muted-foreground">Could not generate questions right now.</p>
            <Button onClick={() => generateQuizMutation.mutate()}><RotateCcw className="mr-2 h-4 w-4" /> Try Again</Button>
          </div>
        ) : isFinished ? (
          <div className="py-6 text-center space-y-5">
            <div className="inline-flex h-20 w-20 rounded-full bg-muted items-center justify-center text-2xl font-bold">
              {score}/{questions.length}
            </div>
            <div>
              <h3 className="text-xl font-bold font-serif">
                {score >= 4 ? 'Awesome Recall!' : score >= 2 ? 'Good Effort!' : 'Needs Quick Revision'}
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                {score >= 4
                  ? 'You have a strong grasp of this topic for interviews.'
                  : 'Review your notes once more and try a fresh quiz set!'}
              </p>
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <Button variant="outline" onClick={onClose}>Back to Notes</Button>
              <Button onClick={() => generateQuizMutation.mutate()}>
                <Sparkles className="mr-2 h-4 w-4" /> New 5 Questions
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <Badge variant="outline">Question {currentIndex + 1} of {questions.length}</Badge>
              <span>Score: {score}</span>
            </div>

            <h3 className="text-base font-semibold leading-snug">{activeQ.question}</h3>

            <div className="space-y-2.5">
              {activeQ.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === activeQ.correctIndex;
                let style = 'border-border hover:bg-muted/60';
                if (selectedOption !== null) {
                  if (isCorrect) style = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
                  else if (isSelected) style = 'border-red-500 bg-red-500/10 text-red-700 dark:text-red-300';
                  else style = 'border-border opacity-60';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={selectedOption !== null}
                    onClick={() => handleSelect(idx)}
                    className={`w-full text-left p-3.5 rounded-xl border text-sm flex items-center justify-between gap-3 transition-all ${style}`}
                  >
                    <span>{opt}</span>
                    {selectedOption !== null && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                    {selectedOption !== null && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-red-500 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div className="p-3.5 rounded-xl bg-muted/50 border text-xs leading-relaxed space-y-2">
                <p><strong>Explanation:</strong> {activeQ.explanation}</p>
                <div className="flex justify-end">
                  <Button size="sm" onClick={handleNext}>
                    {currentIndex + 1 < questions.length ? 'Next Question' : 'See Final Score'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
}
