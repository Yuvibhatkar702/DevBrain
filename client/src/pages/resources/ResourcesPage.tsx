import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  ExternalLink,
  Trash2,
  Globe,
  Search,
  Loader2,
  FileText,
  BookOpen,
  GraduationCap,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Card, CardContent, Badge, Input } from '@/components/ui';
import ResourceFormModal from './ResourceFormModal';
import api from '@/lib/api';
import { useTheme } from '@/contexts/ThemeContext';

function getTypeMeta(type?: string, url?: string, isDark = false) {
  const normalized = (type || '').toLowerCase();
  const isGithubUrl = typeof url === 'string' && /github\.com/i.test(url);

  if (normalized === 'repository' || normalized === 'github' || (isGithubUrl && (!normalized || normalized === 'article'))) {
    return {
      label: 'GitHub',
      boxStyle: isDark
        ? { backgroundColor: 'rgba(139, 92, 246, 0.22)', color: '#c4b5fd' }
        : { backgroundColor: '#ede9fe', color: '#5b21b6' },
      pillStyle: isDark
        ? { backgroundColor: 'rgba(139, 92, 246, 0.22)', color: '#c4b5fd' }
        : { backgroundColor: '#ede9fe', color: '#5b21b6' },
      icon: 'github' as const,
    };
  }

  switch (normalized) {
    case 'video':
      return {
        label: 'Video',
        boxStyle: isDark
          ? { backgroundColor: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5' }
          : { backgroundColor: '#fee2e2', color: '#dc2626' },
        pillStyle: isDark
          ? { backgroundColor: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5' }
          : { backgroundColor: '#fee2e2', color: '#dc2626' },
        icon: 'video' as const,
      };
    case 'documentation':
      return {
        label: 'Documentation',
        boxStyle: isDark
          ? { backgroundColor: 'rgba(59, 130, 246, 0.2)', color: '#93c5fd' }
          : { backgroundColor: '#dbeafe', color: '#2563eb' },
        pillStyle: isDark
          ? { backgroundColor: 'rgba(99, 102, 241, 0.2)', color: '#a5b4fc' }
          : { backgroundColor: '#e0e7ff', color: '#4f46e5' },
        icon: 'documentation' as const,
      };
    case 'course':
      return {
        label: 'Course',
        boxStyle: isDark
          ? { backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#fcd34d' }
          : { backgroundColor: '#fef3c7', color: '#d97706' },
        pillStyle: isDark
          ? { backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#fcd34d' }
          : { backgroundColor: '#fef3c7', color: '#b45309' },
        icon: 'course' as const,
      };
    case 'book':
      return {
        label: 'Book',
        boxStyle: isDark
          ? { backgroundColor: 'rgba(168, 85, 247, 0.2)', color: '#d8b4fe' }
          : { backgroundColor: '#f3e8ff', color: '#9333ea' },
        pillStyle: isDark
          ? { backgroundColor: 'rgba(168, 85, 247, 0.2)', color: '#d8b4fe' }
          : { backgroundColor: '#f3e8ff', color: '#7e22ce' },
        icon: 'documentation' as const,
      };
    case 'other':
      return {
        label: 'Other',
        boxStyle: isDark
          ? { backgroundColor: 'rgba(6, 182, 212, 0.2)', color: '#67e8f9' }
          : { backgroundColor: '#cffafe', color: '#0891b2' },
        pillStyle: isDark
          ? { backgroundColor: 'rgba(6, 182, 212, 0.2)', color: '#67e8f9' }
          : { backgroundColor: '#cffafe', color: '#0e7490' },
        icon: 'other' as const,
      };
    default:
      return {
        label: 'Article',
        boxStyle: isDark
          ? { backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7' }
          : { backgroundColor: '#d1fae5', color: '#059669' },
        pillStyle: isDark
          ? { backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7' }
          : { backgroundColor: '#d1fae5', color: '#047857' },
        icon: 'article' as const,
      };
  }
}

function ResourceTypeIcon({ icon }: { icon: ReturnType<typeof getTypeMeta>['icon'] }) {
  if (icon === 'github') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M12 1.5A10.5 10.5 0 0 0 8.68 21.96c.53.1.72-.23.72-.5v-1.76c-2.93.64-3.55-1.24-3.55-1.24-.48-1.22-1.17-1.54-1.17-1.54-.96-.65.07-.64.07-.64 1.06.07 1.62 1.09 1.62 1.09.94 1.62 2.47 1.15 3.07.88.1-.68.37-1.15.67-1.41-2.34-.27-4.8-1.17-4.8-5.21 0-1.15.41-2.09 1.09-2.83-.11-.27-.47-1.35.1-2.81 0 0 .89-.29 2.9 1.08a10.1 10.1 0 0 1 5.28 0c2.01-1.37 2.9-1.08 2.9-1.08.57 1.46.21 2.54.1 2.81.68.74 1.09 1.68 1.09 2.83 0 4.05-2.46 4.94-4.81 5.2.38.33.72.98.72 1.97v2.92c0 .27.19.6.73.5A10.5 10.5 0 0 0 12 1.5Z" />
      </svg>
    );
  }
  if (icon === 'video') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.75 12 4.75 12 4.75s-5.93 0-7.64.49a2.75 2.75 0 0 0-1.94 1.95C2 8.91 2 12 2 12s0 3.09.42 4.81a2.75 2.75 0 0 0 1.94 1.95c1.71.49 7.64.49 7.64.49s5.93 0 7.64-.49a2.75 2.75 0 0 0 1.94-1.95C22 15.09 22 12 22 12s0-3.09-.42-4.81ZM10 15.25V8.75L15.5 12 10 15.25Z" />
      </svg>
    );
  }
  if (icon === 'documentation') return <BookOpen className="h-5 w-5" />;
  if (icon === 'course') return <GraduationCap className="h-5 w-5" />;
  if (icon === 'other') return <Globe className="h-5 w-5" />;
  return <FileText className="h-5 w-5" />;
}

export default function ResourcesPage() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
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

  const types = [
    { value: '', label: 'ALL' },
    { value: 'article', label: 'ARTICLE' },
    { value: 'video', label: 'VIDEO' },
    { value: 'repository', label: 'GITHUB' },
    { value: 'documentation', label: 'DOCUMENTATION' },
    { value: 'course', label: 'COURSE' },
  ];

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
              key={t.value || 'all'}
              onClick={() => setTypeFilter(t.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors ${typeFilter === t.value ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
            >
              {t.label}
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
        <Card className="overflow-hidden rounded-2xl border-border/80 bg-card shadow-xs">
          <div className="divide-y divide-border/70">
            {resources.map((r: any) => {
              const meta = getTypeMeta(r.type, r.url, isDark);
              const summary = r.description || r.notes;
              return (
                <div
                  key={r._id}
                  className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/35"
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={meta.boxStyle}
                  >
                    <ResourceTypeIcon icon={meta.icon} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate text-sm font-semibold text-foreground hover:text-primary transition-colors"
                      >
                        {r.title}
                      </a>
                      {r.technology?.name && (
                        <Badge variant="outline" className="hidden sm:inline-flex text-[10px] px-2 py-0">
                          {r.technology.name}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {summary || r.url}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium"
                      style={meta.pillStyle}
                    >
                      {meta.label}
                    </span>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      title="Open resource"
                      aria-label="Open resource"
                      className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => deleteMutation.mutate(r._id)}
                      title="Remove resource"
                      aria-label="Remove resource"
                      className="rounded-lg p-1.5 text-muted-foreground/75 transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <ResourceFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} mode="create" />
    </motion.div>
  );
}
