import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileUp, Sparkles, BookOpen, HelpCircle, Layers, Save, BookmarkPlus, RotateCw, Loader2, FileText } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';
import { Button, Card, CardContent, Badge, Input, Textarea } from '@/components/ui';
import api from '@/lib/api';

interface SmartNotesResult {
  title: string;
  summary: string;
  structuredNotes: string;
  importantQuestions: Array<{ question: string; answer: string }>;
  flashcards: Array<{ front: string; back: string }>;
}

export default function SmartNotesPage() {
  const queryClient = useQueryClient();
  const [inputMode, setInputMode] = useState<'file' | 'text'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [rawText, setRawText] = useState('');
  const [result, setResult] = useState<SmartNotesResult | null>(null);
  const [activeTab, setActiveTab] = useState<'notes' | 'summary' | 'questions' | 'flashcards'>('notes');
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const generateMutation = useMutation({
    mutationFn: async () => {
      if (inputMode === 'file') {
        if (!selectedFile) throw new Error('Please choose a PDF, PPTX, TXT, or MD file');
        const formData = new FormData();
        formData.append('file', selectedFile);
        if (customTitle.trim()) formData.append('title', customTitle.trim());
        const res: any = await api.post('/ai/pdf-smart-notes', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data as SmartNotesResult;
      } else {
        if (rawText.trim().length < 30) throw new Error('Please paste at least 30 characters of lecture notes');
        const res: any = await api.post('/ai/pdf-smart-notes', {
          title: customTitle.trim() || undefined,
          text: rawText.trim(),
        });
        return res.data as SmartNotesResult;
      }
    },
    onSuccess: (data) => {
      setResult(data);
      setActiveTab('notes');
      setCardIndex(0);
      setIsFlipped(false);
      queryClient.invalidateQueries({ queryKey: ['gamification-overview'] });
      toast.success('Smart Notes generated! (+20 XP)');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to generate smart notes'),
  });

  const saveNoteMutation = useMutation({
    mutationFn: async () => {
      if (!result) return;
      const content = `# ${result.title}\n\n## Summary\n${result.summary}\n\n${result.structuredNotes}`;
      return api.post('/notes', {
        title: result.title,
        content,
        tags: ['smart-notes'],
        flashcards: result.flashcards,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['gamification-overview'] });
      toast.success('Saved to your Notes library! (+15 XP)');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save note'),
  });

  const saveQuestionMutation = useMutation({
    mutationFn: async (qa: { question: string; answer: string }) => {
      return api.post('/interview', {
        question: qa.question,
        answer: qa.answer,
        category: 'Technical',
        difficulty: 'medium',
        tags: ['Smart Notes', result?.title || 'Study'],
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interview-questions'] });
      toast.success('Question saved to Interview Bank!');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save question'),
  });

  const activeCard = result?.flashcards?.[cardIndex];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="desk-page max-w-5xl mx-auto space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif">PDF to Smart Notes</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Upload college PDFs, PPTX slides, or lecture text—DEVI turns them into structured notes, summaries, exam Q&A, and flashcards.
          </p>
        </div>
      </div>

      {/* Input Card */}
      <Card>
        <CardContent className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-lg border p-1 bg-muted/40">
              <button
                type="button"
                onClick={() => setInputMode('file')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${inputMode === 'file' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Upload PDF / PPTX / TXT
              </button>
              <button
                type="button"
                onClick={() => setInputMode('text')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${inputMode === 'text' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Paste Lecture Text
              </button>
            </div>
            <Input
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Optional title (e.g., Operating Systems Unit 2)"
              className="sm:max-w-xs"
            />
          </div>

          {inputMode === 'file' ? (
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl p-8 cursor-pointer hover:border-foreground/50 hover:bg-muted/30 transition-colors text-center">
              <FileUp className="h-9 w-9 text-muted-foreground mb-3" />
              {selectedFile ? (
                <div className="space-y-1">
                  <p className="font-semibold text-sm">{selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024).toFixed(1)} KB • Click to replace</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="font-semibold text-sm">Click to upload PDF, PPTX, TXT, or Markdown</p>
                  <p className="text-xs text-muted-foreground">Max file size 15 MB • Works best with text-based lecture slides & PDFs</p>
                </div>
              )}
              <input
                type="file"
                accept=".pdf,.pptx,.txt,.md,.csv"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              />
            </label>
          ) : (
            <Textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste your college lecture notes, syllabus unit, or article text here..."
              className="min-h-[160px]"
            />
          )}

          <div className="flex justify-end">
            <Button onClick={() => generateMutation.mutate()} isLoading={generateMutation.isPending}>
              <Sparkles className="mr-2 h-4 w-4" /> Transform with DEVI AI
            </Button>
          </div>
        </CardContent>
      </Card>

      {generateMutation.isPending && (
        <Card>
          <CardContent className="p-12 flex flex-col items-center justify-center gap-3 text-muted-foreground">
            <Loader2 className="h-7 w-7 animate-spin" />
            <p className="text-sm">DEVI is extracting key concepts, exam questions, and flashcards...</p>
          </CardContent>
        </Card>
      )}

      {/* Result Workspace */}
      {result && !generateMutation.isPending && (
        <Card className="border-foreground/20">
          <CardContent className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
              <div>
                <Badge variant="secondary" className="mb-1">Generated Smart Pack</Badge>
                <h2 className="text-2xl font-bold font-serif">{result.title}</h2>
              </div>
              <Button size="sm" onClick={() => saveNoteMutation.mutate()} isLoading={saveNoteMutation.isPending}>
                <Save className="mr-2 h-4 w-4" /> Save to My Notes
              </Button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { id: 'notes', label: 'Structured Notes', icon: <FileText className="h-3.5 w-3.5" /> },
                { id: 'summary', label: 'Summary', icon: <BookOpen className="h-3.5 w-3.5" /> },
                { id: 'questions', label: `Important Qs (${result.importantQuestions?.length || 0})`, icon: <HelpCircle className="h-3.5 w-3.5" /> },
                { id: 'flashcards', label: `Flashcards (${result.flashcards?.length || 0})`, icon: <Layers className="h-3.5 w-3.5" /> },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${activeTab === tab.id ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:text-foreground'}`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'notes' && (
              <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.structuredNotes}</ReactMarkdown>
              </div>
            )}

            {activeTab === 'summary' && (
              <div className="p-5 rounded-xl bg-muted/40 border text-sm leading-relaxed">
                {result.summary}
              </div>
            )}

            {activeTab === 'questions' && (
              <div className="space-y-3">
                {(result.importantQuestions || []).map((qa, idx) => (
                  <div key={idx} className="p-4 rounded-xl border bg-muted/20 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold text-sm">Q{idx + 1}. {qa.question}</h3>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => saveQuestionMutation.mutate(qa)}
                        className="shrink-0"
                      >
                        <BookmarkPlus className="mr-1.5 h-3.5 w-3.5" /> Save Q&A
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{qa.answer}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'flashcards' && activeCard && (
              <div className="space-y-4">
                <div
                  onClick={() => setIsFlipped((f) => !f)}
                  className="min-h-[200px] rounded-2xl border-2 border-border bg-muted/30 p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:border-foreground/40 transition-all select-none"
                >
                  <Badge variant="outline" className="mb-3">
                    {isFlipped ? 'Answer (Back)' : 'Concept (Front)'} • Card {cardIndex + 1}/{result.flashcards.length}
                  </Badge>
                  <p className="text-lg font-semibold max-w-lg leading-relaxed">
                    {isFlipped ? activeCard.back : activeCard.front}
                  </p>
                  <span className="text-xs text-muted-foreground mt-4 inline-flex items-center gap-1">
                    <RotateCw className="h-3 w-3" /> Click card to flip
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={cardIndex === 0}
                    onClick={() => {
                      setCardIndex((i) => Math.max(0, i - 1));
                      setIsFlipped(false);
                    }}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={cardIndex >= result.flashcards.length - 1}
                    onClick={() => {
                      setCardIndex((i) => Math.min(result.flashcards.length - 1, i + 1));
                      setIsFlipped(false);
                    }}
                  >
                    Next Card
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
