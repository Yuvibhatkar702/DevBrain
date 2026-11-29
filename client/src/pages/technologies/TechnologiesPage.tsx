import React from 'react';
import { Trash2, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { useDialog } from '../../contexts/DialogContext';

// ---- Color palette for subjects ----
const SUBJECT_COLORS = [
  '#8B7355', '#B8A48A', '#06b6d4', '#10b981',
  '#f59e0b', '#ef4444', '#ec4899', '#14b8a6',
];

export default function TechnologiesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showConfirm, showPrompt } = useDialog();

  const { data: subjects = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['technologies'],
    queryFn: async () => {
      const res = await api.get('/technologies');
      if (!Array.isArray(res.data)) throw new Error('Unexpected subjects response');
      return res.data;
    }
  });

  const createTechnologyMutation = useMutation({
    mutationFn: async (newTech: { name: string; color: string; icon: string }) => {
      const res = await api.post('/technologies', newTech);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Subject created! 🎉');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to create subject'),
  });

  const deleteTechnologyMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/technologies/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Subject deleted');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to delete subject'),
  });

  const handleAddSubject = async () => {
    const name = await showPrompt({
      title: 'Create New Subject',
      message: 'Name your new subject:',
      placeholder: 'e.g. Data Structures, Physics, Accounting',
      confirmText: 'Create Subject',
    });
    if (name?.trim()) {
      const color = SUBJECT_COLORS[subjects.length % SUBJECT_COLORS.length];
      createTechnologyMutation.mutate({ name: name.trim(), color, icon: 'code' });
    }
  };

  if (isError && !subjects.length) {
    return (
      <section className="desk-page space-y-4">
        <h1>Subject library</h1>
        <p role="alert" className="text-muted-foreground">Could not load your subjects.</p>
        <button className="btn-primary" onClick={() => void refetch()}>Retry</button>
      </section>
    );
  }

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-8 lg:p-16 space-y-12 bg-background">
        <div className="animate-pulse space-y-8 max-w-7xl mx-auto">
          <div className="h-16 w-1/3 bg-muted" />
          <div className="h-1.5 rounded-full w-full bg-border" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-muted" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex-1 overflow-y-auto custom-scrollbar"
      style={{ background: 'var(--background)' }}
    >
      <div className="max-w-7xl mx-auto px-6 py-12 lg:px-10 lg:py-12 space-y-8">
        
        {/* ===== PAGE HEADER ===== */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-[var(--border)] pb-8 animate-fade-in-up">
          <div>
            <h1
              className="text-5xl md:text-6xl font-normal leading-tight tracking-tight mb-2"
              style={{ color: 'var(--foreground)', fontFamily: "'Playfair Display', serif" }}
            >
              Subject library
            </h1>
            <p className="text-sm font-medium tracking-wide" style={{ color: 'var(--muted-foreground)' }}>
              Manage and track your learning subjects
            </p>
          </div>
          <button
            onClick={handleAddSubject}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" />
            Add Subject
          </button>
        </div>

        {/* ===== SUBJECTS GRID OR EMPTY STATE ===== */}
        {subjects.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-sm font-medium mb-6" style={{ color: 'var(--muted-foreground)' }}>
              No subjects yet. Create your first subject to begin.
            </p>
            <button 
              onClick={handleAddSubject}
              className="text-xs font-semibold uppercase tracking-widest text-foreground hover:text-accent transition-colors underline underline-offset-4"
            >
              Begin a new subject
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            {subjects.map((s: any, i: number) => {
              const total = s.totalTopics || 0;
              const done = s.completedTopics || 0;
              const progress = total > 0 ? Math.round((done / total) * 100) : 0;
              
              // We'll use the accent color from tokens rather than random colors for a cohesive look
              return (
                <div
                  key={s._id}
                  className="library-cover group cursor-pointer flex flex-col"
                  onClick={() => navigate(`/subjects/${s._id}`)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground">
                      {done} / {total} Topics
                    </span>
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        const confirmed = await showConfirm({
                          title: 'Delete Subject',
                          message: `Delete "${s.name}"? This cannot be undone.`,
                          confirmText: 'Delete',
                          variant: 'danger',
                        });
                        if (confirmed) {
                          deleteTechnologyMutation.mutate(s._id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors"
                      title="Delete Subject"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  
                  <h3
                    className="text-3xl font-normal leading-tight mb-4 group-hover:text-accent transition-colors"
                    style={{ color: 'var(--foreground)', fontFamily: "'Playfair Display', serif" }}
                  >
                    {s.name}
                  </h3>

                  {/* Minimal progress bar */}
                  <div className="mt-auto pt-4">
                    <div className="h-1.5 rounded-full w-full bg-border">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
