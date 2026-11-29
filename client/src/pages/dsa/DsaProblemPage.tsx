import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, Plus, Trash2, CheckCircle2, Clock, Circle, Loader2 } from 'lucide-react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Button, Badge, Card, CardContent, Input, Textarea } from '@/components/ui';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../lib/api';

export default function DsaProblemPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'solutions' | 'add-solution'>('solutions');
  const [language, setLanguage] = useState('JavaScript');
  const [code, setCode] = useState('');
  const [timeComplexity, setTimeComplexity] = useState('O(n)');
  const [spaceComplexity, setSpaceComplexity] = useState('O(n)');
  const [notes, setNotes] = useState('');

  const { data: problem, isLoading } = useQuery({
    queryKey: ['dsa-problem', id],
    queryFn: async () => {
      const res: any = await api.get(`/dsa/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res: any = await api.patch(`/dsa/${id}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dsa-problem', id] });
      queryClient.invalidateQueries({ queryKey: ['dsa-problems'] });
      queryClient.invalidateQueries({ queryKey: ['dsa-stats'] });
      toast.success('Updated!');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/dsa/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dsa-problems'] });
      queryClient.invalidateQueries({ queryKey: ['dsa-stats'] });
      toast.success('Problem deleted');
      navigate('/dsa');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to delete'),
  });

  const handleAddSolution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      toast.error('Please enter your solution code');
      return;
    }
    const existing = problem?.solutions || [];
    updateMutation.mutate(
      {
        solutions: [
          ...existing,
          { language, code, timeComplexity, spaceComplexity, notes },
        ],
        status: problem?.status === 'todo' ? 'solved' : problem?.status,
        lastAttemptDate: new Date().toISOString(),
      },
      {
        onSuccess: () => {
          setCode('');
          setNotes('');
          setActiveTab('solutions');
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="p-12 flex items-center justify-center text-muted-foreground gap-2">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading problem...
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="p-12 text-center space-y-4">
        <p className="text-red-500">Problem not found</p>
        <Link to="/dsa"><Button variant="outline">Back to DSA Dashboard</Button></Link>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="desk-page flex flex-col space-y-5 p-6 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <Link to="/dsa" className="text-muted-foreground hover:text-foreground"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="text-2xl font-bold font-serif">{problem.title}</h1>
          {problem.platform && <Badge variant="secondary">{problem.platform}</Badge>}
          <Badge variant={problem.difficulty === 'easy' ? 'success' : problem.difficulty === 'medium' ? 'warning' : 'destructive'} className="capitalize">
            {problem.difficulty}
          </Badge>
          {problem.topic && <Badge variant="outline">{problem.topic}</Badge>}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(['todo', 'attempted', 'solved'] as const).map(st => (
            <Button
              key={st}
              size="sm"
              variant={problem.status === st ? 'primary' : 'outline'}
              onClick={() => updateMutation.mutate({ status: st, lastAttemptDate: new Date().toISOString() })}
              className="capitalize"
            >
              {st === 'solved' && <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />}
              {st === 'attempted' && <Clock className="mr-1.5 h-3.5 w-3.5" />}
              {st === 'todo' && <Circle className="mr-1.5 h-3.5 w-3.5" />}
              {st}
            </Button>
          ))}
          {problem.url && (
            <a href={problem.url} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm"><ExternalLink className="mr-1.5 h-3.5 w-3.5" /> Open Problem</Button>
            </a>
          )}
          <Button variant="danger" size="sm" onClick={() => deleteMutation.mutate()} isLoading={deleteMutation.isPending}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex border-b gap-2">
        <button
          onClick={() => setActiveTab('solutions')}
          className={`px-4 py-2 text-sm font-medium ${activeTab === 'solutions' ? 'border-b-2 border-foreground text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
        >
          Saved Solutions ({(problem.solutions || []).length})
        </button>
        <button
          onClick={() => setActiveTab('add-solution')}
          className={`px-4 py-2 text-sm font-medium flex items-center gap-1 ${activeTab === 'add-solution' ? 'border-b-2 border-foreground text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
        >
          <Plus className="h-4 w-4" /> Add Solution
        </button>
      </div>

      {activeTab === 'solutions' && (
        <div className="space-y-4">
          {(problem.solutions || []).length === 0 ? (
            <Card>
              <CardContent className="p-10 text-center text-muted-foreground space-y-3">
                <p>No solutions saved yet for this problem.</p>
                <Button size="sm" variant="outline" onClick={() => setActiveTab('add-solution')}>
                  <Plus className="mr-1.5 h-4 w-4" /> Add Your Solution
                </Button>
              </CardContent>
            </Card>
          ) : (
            (problem.solutions || []).map((sol: any, idx: number) => (
              <Card key={sol._id || idx}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="font-semibold text-sm">{sol.language}</div>
                    <div className="flex gap-2">
                      {sol.timeComplexity && <Badge variant="outline">Time: {sol.timeComplexity}</Badge>}
                      {sol.spaceComplexity && <Badge variant="outline">Space: {sol.spaceComplexity}</Badge>}
                    </div>
                  </div>
                  <pre className="rounded-md bg-zinc-950 p-4 font-mono text-xs sm:text-sm text-zinc-100 overflow-x-auto">
                    <code>{sol.code}</code>
                  </pre>
                  {sol.notes && (
                    <p className="text-sm text-muted-foreground bg-muted/40 p-3 rounded-md">{sol.notes}</p>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {activeTab === 'add-solution' && (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleAddSolution} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input label="Language" value={language} onChange={e => setLanguage(e.target.value)} placeholder="JavaScript / C++ / Python" />
                <Input label="Time Complexity" value={timeComplexity} onChange={e => setTimeComplexity(e.target.value)} placeholder="O(n)" />
                <Input label="Space Complexity" value={spaceComplexity} onChange={e => setSpaceComplexity(e.target.value)} placeholder="O(1)" />
              </div>
              <Textarea label="Solution Code" value={code} onChange={e => setCode(e.target.value)} className="font-mono min-h-[220px]" placeholder="Paste your working solution..." />
              <Textarea label="Approach / Key Mistakes to Avoid" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Why this works, edge cases..." />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setActiveTab('solutions')}>Cancel</Button>
                <Button type="submit" isLoading={updateMutation.isPending}>Save Solution</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
