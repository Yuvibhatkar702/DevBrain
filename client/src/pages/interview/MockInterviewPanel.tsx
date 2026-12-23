import { useStudy } from '../tutor/useStudy';
import type { Score } from '../tutor/learning';
import React, { useState, useRef } from 'react';
import { Sparkles, Mic, MicOff, Send, Lightbulb, CheckCircle2, AlertTriangle, ArrowRight, BookmarkPlus, RotateCcw, Loader2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Card, CardContent, Badge, Input, Textarea } from '@/components/ui';
import api from '@/lib/api';

interface AskedQuestion {
  question: string;
  focusArea: string;
  hint: string;
}

interface EvaluationResult {
  score: number;
  verdict: string;
  strengths: string[];
  missingPoints: string[];
  idealAnswer: string;
  followUpQuestion: string;
}

const PRESET_TOPICS = ['React', 'JavaScript', 'Node.js', 'DSA', 'System Design', 'OS & DBMS', 'Behavioral'];

export default function MockInterviewPanel() {
  const [scores, setScores] = useStudy<Score[]>('scores', []);
  const attempts = scores.filter(s=>s.kind==='Interview');
  const queryClient = useQueryClient();
  const [topic, setTopic] = useState('React');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [currentQ, setCurrentQ] = useState<AskedQuestion | null>(null);
  const [askedTopic, setAskedTopic] = useState('React');
  const [askedDifficulty, setAskedDifficulty] = useState(difficulty);
  const [showHint, setShowHint] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const askMutation = useMutation({
    mutationFn: async (overrideQuestion?: string) => {
      if (overrideQuestion) {
        return {
          question: overrideQuestion,
          focusArea: `${topic} Follow-up`,
          hint: 'Build directly on your previous answer with concrete trade-offs or an example.',
        };
      }
      const res: any = await api.post('/ai/mock-interview', {
        topic: topic.trim() || 'JavaScript',
        difficulty,
        mode: 'ask',
        history: history.slice(-6),
      });
      return res.data as AskedQuestion;
    },
    onSuccess: (data) => {
      setAskedTopic(topic.trim() || 'JavaScript');
      setAskedDifficulty(difficulty);
      setCurrentQ(data);
      setEvaluation(null);
      setUserAnswer('');
      setShowHint(false);
      setHistory(prev => [...prev, data.question]);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to generate question'),
  });

  const evaluateMutation = useMutation({
    mutationFn: async () => {
      const res: any = await api.post('/ai/mock-interview', {
        topic: askedTopic,
        difficulty: askedDifficulty,
        mode: 'evaluate',
        question: currentQ?.question,
        userAnswer,
      });
      return res.data as EvaluationResult;
    },
    onSuccess: (data) => {
      setEvaluation(data);
      setScores([{kind:'Interview',topic:askedTopic,percent:data.score*10,at:Date.now(),
        detail: data.verdict + ' ' + data.missingPoints.join(' · ')}, ...scores.slice(0,99)]);
      if (isListening) stopListening();
    },
    onError: (err: any) => toast.error(err.message || 'Failed to evaluate answer'),
  });

  const saveToBankMutation = useMutation({
    mutationFn: async () => {
      if (!currentQ || !evaluation) return;
      await api.post('/interview', {
        question: currentQ.question,
        answer: evaluation.idealAnswer,
        category: askedTopic.toLowerCase().includes('system')
          ? 'System Design'
          : askedTopic.toLowerCase().includes('behav')
          ? 'Behavioral'
          : 'Technical',
        difficulty: askedDifficulty,
        tags: [askedTopic, 'DEVI Mock'],
        isMastered: evaluation.score >= 8,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interview-questions'] });
      queryClient.invalidateQueries({ queryKey: ['interview-stats'] });
      toast.success('Saved Q&A to your Interview Bank!');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save question'),
  });

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Voice input is not supported in this browser. Please type your answer.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + ' ';
      }
      setUserAnswer(prev => (prev ? `${prev.trim()} ${transcript.trim()}` : transcript.trim()));
    };
    recognition.onerror = () => {
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const scoreColor =
    (evaluation?.score ?? 0) >= 8
      ? 'text-emerald-600 bg-emerald-500/10 border-emerald-500/30'
      : (evaluation?.score ?? 0) >= 5
      ? 'text-amber-600 bg-amber-500/10 border-amber-500/30'
      : 'text-red-600 bg-red-500/10 border-red-500/30';

  return (
    <div className="space-y-6">
      {!!attempts.length && <details className="rounded-xl border p-4 text-sm">
        <summary className="cursor-pointer">Interview report · {attempts.length} answers · {Math.round(attempts.reduce((n,s)=>n+s.percent,0)/attempts.length)}% average on this browser</summary>
        {attempts.map((s,i)=><p className="mt-3" key={i}><strong>{s.topic} · {s.percent}% · {new Date(s.at).toLocaleDateString()}</strong><br/>{s.detail}</p>)}
      </details>}
      {/* Setup Bar */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              <div>
                <h2 className="font-bold text-base">DEVI AI Mock Interviewer</h2>
                <p className="text-xs text-muted-foreground">Practice realistic placement questions, speak or type your answer, and get scored out of 10.</p>
              </div>
            </div>
            <div className="flex gap-1.5">
              {(['easy', 'medium', 'hard'] as const).map(lvl => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition-colors ${difficulty === lvl ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESET_TOPICS.map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${topic === t ? 'border-foreground bg-foreground/5 font-semibold' : 'border-border text-muted-foreground hover:text-foreground'}`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="Or enter any custom topic (e.g., Next.js SSR, Binary Trees, SQL Joins)..."
            />
            <Button onClick={() => askMutation.mutate(undefined)} isLoading={askMutation.isPending} className="shrink-0">
              <Sparkles className="mr-2 h-4 w-4" />
              {currentQ ? 'New Question' : 'Start Mock Interview'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Active Question & Answer Box */}
      {currentQ && (
        <Card className="border-foreground/20">
          <CardContent className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{currentQ.focusArea || topic}</Badge>
                <Badge variant="outline" className="capitalize">{difficulty}</Badge>
              </div>
              <button
                type="button"
                onClick={() => setShowHint(h => !h)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 hover:underline"
              >
                <Lightbulb className="h-3.5 w-3.5" /> {showHint ? 'Hide Hint' : 'Need a Hint?'}
              </button>
            </div>

            <h3 className="text-xl font-bold font-serif leading-snug">{currentQ.question}</h3>

            {showHint && currentQ.hint && (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300">
                <strong>Hint:</strong> {currentQ.hint}
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Your Spoken / Written Answer
                </label>
                <button
                  type="button"
                  onClick={isListening ? stopListening : startListening}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-muted text-foreground hover:bg-muted/80'}`}
                >
                  {isListening ? <><MicOff className="h-3.5 w-3.5" /> Stop Mic</> : <><Mic className="h-3.5 w-3.5" /> Speak Answer</>}
                </button>
              </div>

              <Textarea
                value={userAnswer}
                onChange={e => setUserAnswer(e.target.value)}
                placeholder="Explain your answer clearly as if speaking to an interviewer..."
                className="min-h-[130px]"
              />

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  onClick={() => evaluateMutation.mutate()}
                  disabled={!userAnswer.trim() || evaluateMutation.isPending}
                  isLoading={evaluateMutation.isPending}
                >
                  <Send className="mr-2 h-4 w-4" /> Submit for DEVI Score
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Evaluation Feedback */}
      {evaluateMutation.isPending && (
        <Card>
          <CardContent className="p-8 flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" /> DEVI is evaluating your answer...
          </CardContent>
        </Card>
      )}

      {evaluation && !evaluateMutation.isPending && (
        <Card className="border-2 border-foreground/15">
          <CardContent className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">DEVI Feedback</div>
                <p className="font-semibold text-base mt-0.5">{evaluation.verdict}</p>
              </div>
              <div className={`px-4 py-2 rounded-xl border text-center ${scoreColor}`}>
                <div className="text-2xl font-bold leading-none">{evaluation.score}/10</div>
                <div className="text-[10px] uppercase tracking-wider font-semibold mt-1">Score</div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> What You Got Right
                </div>
                <ul className="text-sm space-y-1.5 list-disc pl-4">
                  {(evaluation.strengths || []).map((s, idx) => <li key={idx}>{s}</li>)}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600">
                  <AlertTriangle className="h-4 w-4" /> Missing Points / Edge Cases
                </div>
                <ul className="text-sm space-y-1.5 list-disc pl-4">
                  {(evaluation.missingPoints || []).map((m, idx) => <li key={idx}>{m}</li>)}
                </ul>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-muted/50 border space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Ideal Interview Answer (Say This Out Loud)
              </div>
              <p className="text-sm leading-relaxed">{evaluation.idealAnswer}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => saveToBankMutation.mutate()} isLoading={saveToBankMutation.isPending}>
                <BookmarkPlus className="mr-2 h-4 w-4" /> Save Q&A to Bank
              </Button>
              <div className="flex gap-2">
                {evaluation.followUpQuestion && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => askMutation.mutate(evaluation.followUpQuestion)}
                    isLoading={askMutation.isPending}
                  >
                    <ArrowRight className="mr-1.5 h-4 w-4" /> Answer Follow-Up
                  </Button>
                )}
                <Button size="sm" onClick={() => askMutation.mutate(undefined)} isLoading={askMutation.isPending}>
                  <RotateCcw className="mr-1.5 h-4 w-4" /> Next Question
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
