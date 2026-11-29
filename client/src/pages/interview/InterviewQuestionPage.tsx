import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, CheckCircle2, Clock, Trash2, Loader2 } from 'lucide-react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Badge } from '@/components/ui';
import api from '@/lib/api';

export default function InterviewQuestionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [answer, setAnswer] = useState('');

  const { data: q, isLoading } = useQuery({
    queryKey: ['interview-question', id],
    queryFn: async () => {
      const res: any = await api.get(`/interview/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (q) {
      setAnswer(q.answer || '');
    }
  }, [q]);

  const updateMutation = useMutation({
    mutationFn: async (payload: { answer?: string; isMastered?: boolean }) => {
      const res: any = await api.patch(`/interview/${id}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interview-question', id] });
      queryClient.invalidateQueries({ queryKey: ['interview-questions'] });
      toast.success('Updated!');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/interview/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interview-questions'] });
      queryClient.invalidateQueries({ queryKey: ['interview-stats'] });
      toast.success('Deleted');
      navigate('/interview');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to delete'),
  });

  if (isLoading) {
    return (
      <div className="p-12 flex items-center justify-center text-muted-foreground gap-2">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading question...
      </div>
    );
  }

  if (!q) {
    return (
      <div className="p-12 text-center space-y-4">
        <p className="text-red-500 font-medium">Question not found.</p>
        <Link to="/interview"><Button variant="outline">Back to Interview Prep</Button></Link>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="desk-page flex h-[calc(100vh-4rem)] flex-col space-y-4 p-6 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <Link to="/interview" className="text-muted-foreground hover:text-foreground"><ArrowLeft className="h-5 w-5" /></Link>
          {q.category && <Badge variant="secondary">{q.category}</Badge>}
          {q.difficulty && <Badge variant="outline" className="capitalize">{q.difficulty}</Badge>}
          {(q.tags || []).map((t: string) => <Badge key={t} variant="outline">{t}</Badge>)}
        </div>
        <div className="flex gap-2">
          <Button
            variant={q.isMastered ? 'primary' : 'outline'}
            size="sm"
            onClick={() => updateMutation.mutate({ isMastered: !q.isMastered })}
            isLoading={updateMutation.isPending}
          >
            {q.isMastered ? <><CheckCircle2 className="mr-2 h-4 w-4" /> Mastered</> : <><Clock className="mr-2 h-4 w-4" /> Mark Mastered</>}
          </Button>
          <Button size="sm" onClick={() => updateMutation.mutate({ answer })} isLoading={updateMutation.isPending}>
            <Save className="mr-2 h-4 w-4" /> Save Answer
          </Button>
          <Button variant="danger" size="sm" onClick={() => deleteMutation.mutate()} isLoading={deleteMutation.isPending}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <h1 className="text-2xl font-bold font-serif">{q.question}</h1>

      <div className="flex-1 flex flex-col rounded-md border bg-card overflow-hidden">
        <div className="border-b bg-muted/50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider">Your Answer & Interview Notes</div>
        <textarea
          className="flex-1 resize-none bg-transparent p-4 text-sm leading-relaxed focus:outline-none"
          placeholder="Write your clear, interview-ready answer, edge cases, and examples here..."
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />
      </div>
    </motion.div>
  );
}
