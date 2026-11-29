import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, ExternalLink, CheckCircle2, Circle, Trash2, Globe, Search, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Card, CardContent, Badge, Input } from '@/components/ui';
import ResourceFormModal from './ResourceFormModal';
import api from '@/lib/api';

export default function ResourcesPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ['resources', typeFilter, search],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (typeFilter) params.set('type', typeFilter);
      if (search.trim()) params.set('search', search.trim());
      const res: any = await api.get(`/resources?${params.toString()}`);
      return res.data || [];
    },
  });

  const toggleReadMutation = useMutation({
    mutationFn: async ({ id, isRead }: { id: string; isRead: boolean }) => {
      await api.patch(`/resources/${id}`, { isRead: !isRead });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resources'] }),
    onError: (err: any) => toast.error(err.message || 'Failed to update resource'),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/resources/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      toast.success('Resource removed');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to delete resource'),
  });

  const types = ['', 'article', 'video', 'github', 'documentation', 'course'];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="desk-page space-y-6 p-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif">Learning Resources</h1>
          <p className="text-sm text-muted-foreground mt-1">Keep articles, videos, docs, and GitHub repos organized in one place</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add Resource</Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          {types.map(t => (
            <button
              key={t || 'all'}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors ${typeFilter === t ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
            >
              {t || 'All'}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Filter resources..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 flex items-center justify-center text-muted-foreground gap-2">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading resources...
        </div>
      ) : resources.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground space-y-3">
            <Globe className="h-10 w-10 mx-auto opacity-25" />
            <p>No resources saved yet.</p>
            <Button variant="outline" size="sm" onClick={() => setIsModalOpen(true)}>Save your first link</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {resources.map((r: any) => (
            <Card key={r._id} className="flex flex-col justify-between">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="secondary" className="capitalize">{r.type || 'article'}</Badge>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleReadMutation.mutate({ id: r._id, isRead: !!r.isRead })}
                      title={r.isRead ? 'Mark unread' : 'Mark as read'}
                      className="p-1 text-muted-foreground hover:text-foreground"
                    >
                      {r.isRead ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <Circle className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => deleteMutation.mutate(r._id)}
                      title="Delete resource"
                      className="p-1 text-muted-foreground hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <h3 className={`font-semibold text-base line-clamp-2 ${r.isRead ? 'line-through opacity-70' : ''}`}>
                  {r.title}
                </h3>
                {r.notes && <p className="text-xs text-muted-foreground line-clamp-2">{r.notes}</p>}
                {r.technology?.name && <Badge variant="outline">{r.technology.name}</Badge>}
              </CardContent>
              <div className="px-5 pb-4 pt-1 flex items-center justify-between border-t border-border/40 mt-2">
                <span className="text-[11px] text-muted-foreground truncate max-w-[180px]">{r.url}</span>
                <a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold hover:underline">
                  Open <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ResourceFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} mode="create" />
    </motion.div>
  );
}
