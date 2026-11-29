import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, CalendarClock, Brain, BookOpen, Plus, Trash2, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button, Card, CardContent, Badge, Modal, Select } from '@/components/ui';
import api from '@/lib/api';

export default function RevisionPage() {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [itemType, setItemType] = useState<'note' | 'dsa' | 'interview'>('note');
  const [selectedItemId, setSelectedItemId] = useState('');

  const { data: dueItems = [], isLoading: loadingDue } = useQuery({
    queryKey: ['revisions-due'],
    queryFn: async () => {
      const res: any = await api.get('/revisions/due');
      return res.data || [];
    },
  });

  const { data: allItems = [], isLoading: loadingAll } = useQuery({
    queryKey: ['revisions-all'],
    queryFn: async () => {
      const res: any = await api.get('/revisions');
      return res.data || [];
    },
  });

  const { data: notes = [] } = useQuery({
    queryKey: ['notes-for-rev'],
    queryFn: async () => ((await api.get('/notes')) as any).data || [],
    enabled: isAddOpen && itemType === 'note',
  });

  const { data: dsaProblems = [] } = useQuery({
    queryKey: ['dsa-for-rev'],
    queryFn: async () => ((await api.get('/dsa')) as any).data || [],
    enabled: isAddOpen && itemType === 'dsa',
  });

  const { data: interviewQs = [] } = useQuery({
    queryKey: ['interview-for-rev'],
    queryFn: async () => ((await api.get('/interview')) as any).data || [],
    enabled: isAddOpen && itemType === 'interview',
  });

  const completeMutation = useMutation({
    mutationFn: async (id: string) => api.patch(`/revisions/${id}/complete`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['revisions-due'] });
      queryClient.invalidateQueries({ queryKey: ['revisions-all'] });
      toast.success('Revision completed! Next review scheduled.');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to complete revision'),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/revisions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['revisions-due'] });
      queryClient.invalidateQueries({ queryKey: ['revisions-all'] });
      toast.success('Removed from revision queue');
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!selectedItemId) throw new Error('Please choose an item');
      return api.post('/revisions', {
        itemType,
        itemId: selectedItemId,
        nextRevisionDate: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['revisions-due'] });
      queryClient.invalidateQueries({ queryKey: ['revisions-all'] });
      toast.success('Added to Spaced Repetition queue!');
      setSelectedItemId('');
      setIsAddOpen(false);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to schedule revision'),
  });

  const candidateOptions =
    itemType === 'note'
      ? notes.map((n: any) => ({ value: n._id, label: n.title }))
      : itemType === 'dsa'
      ? dsaProblems.map((d: any) => ({ value: d._id, label: d.title }))
      : interviewQs.map((q: any) => ({ value: q._id, label: q.question }));

  const upcomingItems = allItems.filter(
    (item: any) => !dueItems.some((d: any) => d._id === item._id)
  );

  const getItemRoute = (rev: any) => {
    if (rev.itemType === 'dsa') return `/dsa/${rev.itemId}`;
    if (rev.itemType === 'interview') return `/interview/${rev.itemId}`;
    return `/notes/${rev.itemId}`;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="desk-page space-y-8 p-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif">Spaced Repetition</h1>
          <p className="text-sm text-muted-foreground mt-1">Review items on schedule so concepts stick before exams & interviews</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex gap-4 text-center">
            <div>
              <div className="text-2xl font-bold">{dueItems.length}</div>
              <div className="text-[11px] text-muted-foreground uppercase">Due Now</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{upcomingItems.length}</div>
              <div className="text-[11px] text-muted-foreground uppercase">Upcoming</div>
            </div>
          </div>
          <Button onClick={() => setIsAddOpen(true)}><Plus className="mr-2 h-4 w-4" /> Schedule Item</Button>
        </div>
      </div>

      {loadingDue || loadingAll ? (
        <div className="p-12 flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading revision queue...
        </div>
      ) : (
        <>
          <div className="space-y-4">
            <h2 className="text-xl font-semibold flex items-center gap-2 text-amber-600">
              <CalendarClock className="h-5 w-5" /> Due for Review ({dueItems.length})
            </h2>
            {dueItems.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground space-y-2">
                  <p>You're all caught up! Schedule a note, DSA problem, or interview question to revise regularly.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {dueItems.map((rev: any) => (
                  <Card key={rev._id} className="border-amber-500/40 bg-amber-500/5">
                    <CardContent className="p-4 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2 text-amber-600">
                          {rev.itemType === 'note' ? <BookOpen className="h-4 w-4" /> : <Brain className="h-4 w-4" />}
                          <span className="text-xs font-semibold uppercase">{rev.itemType}</span>
                        </div>
                        <Badge variant="outline">Lvl {rev.level ?? 0}</Badge>
                      </div>
                      <Link to={getItemRoute(rev)} className="font-semibold text-sm hover:underline block">
                        Open {rev.itemType} item →
                      </Link>
                      <div className="text-xs text-muted-foreground">
                        Reviewed {rev.revisionCount || 0} times
                      </div>
                      <div className="flex gap-2 pt-1">
                        <Button size="sm" className="flex-1" onClick={() => completeMutation.mutate(rev._id)} isLoading={completeMutation.isPending}>
                          <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Got It
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(rev._id)}>
                          <Trash2 className="h-4 w-4 text-muted-foreground hover:text-red-500" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {upcomingItems.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Scheduled Upcoming ({upcomingItems.length})</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {upcomingItems.map((rev: any) => (
                  <Card key={rev._id}>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="uppercase">{rev.itemType}</Badge>
                        <span className="text-xs text-muted-foreground">Lvl {rev.level ?? 0}</span>
                      </div>
                      <Link to={getItemRoute(rev)} className="text-sm font-medium hover:underline block">
                        Open item →
                      </Link>
                      <div className="text-xs text-muted-foreground">
                        Next due: {new Date(rev.nextRevisionDate).toLocaleDateString()}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Schedule Spaced Repetition">
        <div className="space-y-4">
          <Select
            label="Item Type"
            value={itemType}
            onChange={(e) => {
              setItemType(e.target.value as any);
              setSelectedItemId('');
            }}
            options={[
              { value: 'note', label: 'Personal Note' },
              { value: 'dsa', label: 'DSA Problem' },
              { value: 'interview', label: 'Interview Question' },
            ]}
          />
          <Select
            label="Select Item"
            value={selectedItemId}
            onChange={(e) => setSelectedItemId(e.target.value)}
            options={[
              { value: '', label: candidateOptions.length ? 'Choose an item...' : 'No items found in this category' },
              ...candidateOptions,
            ]}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setIsAddOpen(false)}>Cancel</Button>
            <Button onClick={() => createMutation.mutate()} isLoading={createMutation.isPending} disabled={!selectedItemId}>
              Add to Queue
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
