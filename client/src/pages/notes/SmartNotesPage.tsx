import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  BookmarkPlus,
  BookOpen,
  Check,
  FileText,
  FileUp,
  HelpCircle,
  Layers,
  Loader2,
  RotateCw,
  Save,
  Sparkles,
  X,
} from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';
import { Badge, Button, Card, CardContent, Textarea } from '@/components/ui';
import api from '@/lib/api';

interface SmartNotesResult {
  title: string;
  summary: string;
  structuredNotes: string;
  importantQuestions: Array<{ question: string; answer: string }>;
  flashcards: Array<{ front: string; back: string }>;
  sourceMode?: 'devi-ai' | 'local-extractor';
  notice?: string;
}

export default function SmartNotesPage() {
  const queryClient = useQueryClient();
  const [inputMode, setInputMode] = useState<'file' | 'text'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [rawText, setRawText] = useState('');
  const [result, setResult] = useState<SmartNotesResult | null>(null);
  const [activeTab, setActiveTab] = useState<'notes' | 'summary' | 'questions' | 'flashcards'>('notes');
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);
  const [savedQuestionIndices, setSavedQuestionIndices] = useState<Set<number>>(new Set());

  const handleFilePick = (file: File | null) => {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      toast.error('File must be 15 MB or smaller.');
      return;
    }
    setSelectedFile(file);
  };

  const generateMutation = useMutation({
    mutationFn: async () => {
      if (inputMode === 'file') {
        if (!selectedFile) throw new Error('Please choose a PDF, PPTX, TXT, CSV, or MD file.');
        const formData = new FormData();
        formData.append('file', selectedFile);
        const res: any = await api.post('/ai/pdf-smart-notes', formData);
        return res.data as SmartNotesResult;
      }

      if (rawText.trim().length < 30) {
        throw new Error('Please paste at least 30 characters of lecture notes.');
      }
      const res: any = await api.post('/ai/pdf-smart-notes', {
        text: rawText.trim(),
      });
      return res.data as SmartNotesResult;
    },
    onSuccess: (data) => {
      setResult(data);
      setActiveTab('notes');
      setCardIndex(0);
      setIsFlipped(false);
      setNoteSaved(false);
      setSavedQuestionIndices(new Set());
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
      setNoteSaved(true);
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['gamification-overview'] });
      toast.success('Saved to your Notes library!');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save note'),
  });

  const saveQuestionMutation = useMutation({
    mutationFn: async ({ qa, idx }: { qa: { question: string; answer: string }; idx: number }) => {
      await api.post('/interview', {
        question: qa.question,
        answer: qa.answer,
        category: 'Technical',
        difficulty: 'medium',
        tags: ['Smart Notes', result?.title || 'Study'],
      });
      return idx;
    },
    onSuccess: (idx) => {
      setSavedQuestionIndices((prev) => new Set(prev).add(idx));
      queryClient.invalidateQueries({ queryKey: ['interview-questions'] });
      toast.success('Question saved to Interview Bank!');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save question'),
  });

  const activeCard = result?.flashcards?.[cardIndex];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-8 sm:py-8"
    >
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          PDF to Smart Notes
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload college PDFs, PPTX slides, or lecture text to turn them into structured notes, summaries, exam Q&amp;A, and flashcards.
        </p>
      </header>

      {/* Input Card */}
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-lg border border-border p-1 bg-muted/40">
              <button
                type="button"
                onClick={() => setInputMode('file')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  inputMode === 'file'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Upload PDF / PPTX / TXT
              </button>
              <button
                type="button"
                onClick={() => setInputMode('text')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  inputMode === 'text'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Paste Lecture Text
              </button>
            </div>
          </div>

          {inputMode === 'file' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFilePick(e.dataTransfer.files?.[0] || null);
              }}
              className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
                isDragging
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50 hover:bg-muted/30'
              }`}
            >
              {selectedFile && (
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  aria-label="Remove selected file"
                  className="absolute right-3 top-3 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <label className="flex w-full flex-col items-center cursor-pointer">
                <FileUp className="h-9 w-9 text-muted-foreground mb-3" />
                {selectedFile ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-sm text-foreground">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(selectedFile.size / 1024).toFixed(1)} KB · Click or drop to replace
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="font-semibold text-sm text-foreground">
                      Click or drag to upload PDF, PPTX, TXT, or Markdown
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Max file size 15 MB · Works best with text-based lecture slides &amp; PDFs
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept=".pdf,.pptx,.txt,.md,.csv"
                  className="hidden"
                  onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          ) : (
            <Textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste your college lecture notes, syllabus unit, or article text here (minimum 30 characters)..."
              className="min-h-[160px]"
            />
          )}

          <div className="flex justify-end">
            <Button
              onClick={() => generateMutation.mutate()}
              isLoading={generateMutation.isPending}
              disabled={
                generateMutation.isPending ||
                (inputMode === 'file' ? !selectedFile : rawText.trim().length < 30)
              }
            >
              <Sparkles className="mr-2 h-4 w-4" /> Transform with DEVI AI
            </Button>
          </div>
        </CardContent>
      </Card>

      {generateMutation.isPending && (
        <Card>
          <CardContent className="p-12 flex flex-col items-center justify-center gap-3 text-muted-foreground">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
            <p className="text-sm">Extracting key concepts, exam questions, and flashcards...</p>
          </CardContent>
        </Card>
      )}

      {/* Result Workspace */}
      {result && !generateMutation.isPending && (
        <Card>
          <CardContent className="p-5 sm:p-6 space-y-5">
            {result.notice && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-foreground">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <span>{result.notice}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <Badge variant="secondary" className="mb-1.5">
                  {result.sourceMode === 'local-extractor'
                    ? 'Extracted Smart Pack'
                    : 'DEVI AI Smart Pack'}
                </Badge>
                <h2 className="text-xl font-semibold text-foreground">{result.title}</h2>
              </div>
              <Button
                size="sm"
                onClick={() => saveNoteMutation.mutate()}
                isLoading={saveNoteMutation.isPending}
                disabled={noteSaved || saveNoteMutation.isPending}
              >
                {noteSaved ? (
                  <>
                    <Check className="mr-1.5 h-4 w-4" /> Saved to My Notes
                  </>
                ) : (
                  <>
                    <Save className="mr-1.5 h-4 w-4" /> Save to My Notes
                  </>
                )}
              </Button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { id: 'notes', label: 'Structured Notes', icon: <FileText className="h-3.5 w-3.5" /> },
                { id: 'summary', label: 'Summary', icon: <BookOpen className="h-3.5 w-3.5" /> },
                {
                  id: 'questions',
                  label: `Important Qs (${result.importantQuestions?.length || 0})`,
                  icon: <HelpCircle className="h-3.5 w-3.5" />,
                },
                {
                  id: 'flashcards',
                  label: `Flashcards (${result.flashcards?.length || 0})`,
                  icon: <Layers className="h-3.5 w-3.5" />,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  }`}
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
              <div className="p-5 rounded-xl bg-muted/40 border border-border text-sm leading-relaxed text-foreground">
                {result.summary}
              </div>
            )}

            {activeTab === 'questions' && (
              <div className="space-y-3">
                {(result.importantQuestions || []).map((qa, idx) => {
                  const isSaved = savedQuestionIndices.has(idx);
                  return (
                    <div key={idx} className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-semibold text-sm text-foreground">
                          Q{idx + 1}. {qa.question}
                        </h3>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isSaved || saveQuestionMutation.isPending}
                          onClick={() => saveQuestionMutation.mutate({ qa, idx })}
                          className="shrink-0"
                        >
                          {isSaved ? (
                            <>
                              <Check className="mr-1.5 h-3.5 w-3.5" /> Saved
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="mr-1.5 h-3.5 w-3.5" /> Save Q&amp;A
                            </>
                          )}
                        </Button>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{qa.answer}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'flashcards' && activeCard && (
              <div className="space-y-4">
                <div
                  onClick={() => setIsFlipped((f) => !f)}
                  className="min-h-[200px] rounded-2xl border-2 border-border bg-muted/30 p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:border-primary/40 transition-all select-none"
                >
                  <Badge variant="outline" className="mb-3">
                    {isFlipped ? 'Answer (Back)' : 'Concept (Front)'} · Card {cardIndex + 1}/
                    {result.flashcards.length}
                  </Badge>
                  <p className="text-base sm:text-lg font-semibold max-w-lg leading-relaxed text-foreground">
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
