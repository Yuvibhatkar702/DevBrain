import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Code, Database, Monitor, Brain, MessageSquare, Plus, Loader2, Sparkles, BookMarked } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button, Card, CardContent, Badge, Input } from '@/components/ui';
import InterviewFormModal from './InterviewFormModal';
import MockInterviewPanel from './MockInterviewPanel';
import api from '@/lib/api';

export default function InterviewDashboardPage() {
  const [activeMode, setActiveMode] = useState<'mock' | 'bank'>('mock');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['interview-questions', selectedCategory, search],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory) params.set('category', selectedCategory);
      if (search.trim()) params.set('search', search.trim());
      const res: any = await api.get(`/interview?${params.toString()}`);
      return res.data || [];
    },
  });

  const { data: stats = [] } = useQuery({
    queryKey: ['interview-stats'],
    queryFn: async () => {
      const res: any = await api.get('/interview/stats');
      return res.data || [];
    },
  });

  const getCount = (cat: string) => {
    const found = stats.find((s: any) => s._id === cat);
    return found ? found.count : 0;
  };

  const categories = [
    { name: 'Technical', icon: <Code className="h-6 w-6" />, color: 'text-blue-500' },
    { name: 'Behavioral', icon: <Users className="h-6 w-6" />, color: 'text-green-500' },
    { name: 'System Design', icon: <Monitor className="h-6 w-6" />, color: 'text-purple-500' },
    { name: 'Database', icon: <Database className="h-6 w-6" />, color: 'text-yellow-500' },
    { name: 'HR', icon: <MessageSquare className="h-6 w-6" />, color: 'text-pink-500' },
    { name: 'Coding', icon: <Brain className="h-6 w-6" />, color: 'text-orange-500' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="desk-page space-y-6 p-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif">Interview Prep</h1>
          <p className="text-sm text-muted-foreground mt-1">Practice live with DEVI AI Mock Interviewer or manage your Q&A bank</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border p-1 bg-muted/40">
            <button
              type="button"
              onClick={() => setActiveMode('mock')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${activeMode === 'mock' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Sparkles className="h-3.5 w-3.5" /> AI Mock Interview
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('bank')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${activeMode === 'bank' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <BookMarked className="h-3.5 w-3.5" /> Question Bank
            </button>
          </div>
          <Button onClick={() => setIsModalOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add Question</Button>
        </div>
      </div>

      {activeMode === 'mock' ? (
        <MockInterviewPanel />
      ) : (
        <>
          <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
            {categories.map(c => {
              const isActive = selectedCategory === c.name;
              return (
                <Card
                  key={c.name}
                  onClick={() => setSelectedCategory(isActive ? '' : c.name)}
                  className={`cursor-pointer transition-all hover:bg-accent/50 ${isActive ? 'border-foreground ring-1 ring-foreground' : ''}`}
                >
                  <CardContent className="flex flex-col items-center justify-center p-5 text-center">
                    <div className={`mb-2 ${c.color}`}>{c.icon}</div>
                    <div className="font-semibold text-sm">{c.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{getCount(c.name)} Qs</div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold">{selectedCategory ? `${selectedCategory} Questions` : 'All Questions'}</h2>
              {selectedCategory && (
                <Button variant="ghost" size="sm" onClick={() => setSelectedCategory('')}>Clear filter</Button>
              )}
            </div>
            <Input placeholder="Search questions..." className="max-w-xs" value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          <div className="rounded-md border bg-card">
            {isLoading ? (
              <div className="p-8 flex items-center justify-center text-muted-foreground gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading questions...
              </div>
            ) : questions.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground space-y-3">
                <p>No interview questions saved yet.</p>
                <Button variant="outline" size="sm" onClick={() => setIsModalOpen(true)}>Add your first question</Button>
              </div>
            ) : (
              questions.map((q: any, i: number) => (
                <div key={q._id} className={`flex items-center justify-between gap-4 p-4 ${i !== questions.length - 1 ? 'border-b' : ''}`}>
                  <div className="min-w-0">
                    <Link to={`/interview/${q._id}`} className="font-medium hover:underline block truncate">{q.question}</Link>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {q.category && <Badge variant="secondary">{q.category}</Badge>}
                      {q.difficulty && <Badge variant="outline" className="capitalize">{q.difficulty}</Badge>}
                      {(q.tags || []).slice(0, 3).map((tag: string) => (
                        <Badge key={tag} variant="outline">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                  <Badge variant={q.isMastered ? 'success' : 'warning'} className="shrink-0">
                    {q.isMastered ? 'Mastered' : 'Needs Review'}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </>
      )}

      <InterviewFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </motion.div>
  );
}
