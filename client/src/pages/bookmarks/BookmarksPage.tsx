import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, BookOpen, Search, ChevronDown, ChevronRight, Layers } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui';
import api from '../../lib/api';

export default function BookmarksPage() {
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [collapsedSubjects, setCollapsedSubjects] = useState<Record<string, boolean>>({});

  const { data: topics = [], isLoading } = useQuery({
    queryKey: ['starred-topics'],
    queryFn: async () => {
      const res: any = await api.get('/topics/starred');
      return res.data || [];
    },
  });

  const subjects = useMemo(() => {
    const map = new Map<string, { id: string; name: string; count: number }>();
    topics.forEach((topic: any) => {
      const subjectId = topic.module?.technology?._id || 'unknown';
      const subjectName = topic.module?.technology?.name || 'Unknown Subject';
      const existing = map.get(subjectId);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(subjectId, { id: subjectId, name: subjectName, count: 1 });
      }
    });
    return Array.from(map.values());
  }, [topics]);

  const groupedBySubject = useMemo(() => {
    const q = search.trim().toLowerCase();
    const groups: Record<string, { subjectName: string; subjectId: string; topics: any[] }> = {};

    topics.forEach((topic: any) => {
      const subjectId = topic.module?.technology?._id || 'unknown';
      const subjectName = topic.module?.technology?.name || 'Unknown Subject';

      if (selectedSubject !== 'all' && subjectId !== selectedSubject) return;

      if (q) {
        const titleMatch = (topic.title || '').toLowerCase().includes(q);
        const phaseMatch = (topic.module?.title || '').toLowerCase().includes(q);
        const subjectMatch = subjectName.toLowerCase().includes(q);
        if (!titleMatch && !phaseMatch && !subjectMatch) return;
      }

      if (!groups[subjectId]) {
        groups[subjectId] = { subjectName, subjectId, topics: [] };
      }
      groups[subjectId].topics.push(topic);
    });

    return Object.values(groups);
  }, [topics, search, selectedSubject]);

  const toggleSubjectCollapse = (subjectId: string) => {
    setCollapsedSubjects((prev) => ({ ...prev, [subjectId]: !prev[subjectId] }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="desk-page p-6 max-w-6xl mx-auto space-y-6 pb-16"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
              <Star className="h-5 w-5 fill-current" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-serif text-foreground">
              Starred Topics
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Your bookmarked topics organized by subject for quick revision & interview prep.
          </p>
        </div>

        {!isLoading && topics.length > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-medium text-muted-foreground shadow-2xs">
            <Layers className="h-3.5 w-3.5 text-primary" />
            <span>
              <strong className="text-foreground">{topics.length}</strong>{' '}
              {topics.length === 1 ? 'topic' : 'topics'} across{' '}
              <strong className="text-foreground">{subjects.length}</strong>{' '}
              {subjects.length === 1 ? 'subject' : 'subjects'}
            </span>
          </div>
        )}
      </div>

      {/* Filter Bar */}
      {!isLoading && topics.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSubject('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                selectedSubject === 'all'
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              All ({topics.length})
            </button>
            {subjects.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSubject(sub.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  selectedSubject === sub.id
                    ? 'bg-foreground text-background'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {sub.name} ({sub.count})
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search subject or topic..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center p-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : topics.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 text-center py-20 px-6">
          <Star className="h-10 w-10 text-amber-500/40 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-foreground">No starred topics yet</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
            Click the star icon on any topic inside your subjects to pin it here for quick revision.
          </p>
        </div>
      ) : groupedBySubject.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card text-center py-14 px-6">
          <p className="text-sm text-muted-foreground">No starred topics match "{search}".</p>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedBySubject.map((group) => {
            const isCollapsed = !!collapsedSubjects[group.subjectId];
            return (
              <div
                key={group.subjectId}
                className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-2xs"
              >
                {/* Collapsible Subject Header */}
                <button
                  type="button"
                  onClick={() => toggleSubjectCollapse(group.subjectId)}
                  className="w-full flex items-center justify-between gap-3 px-5 py-3.5 bg-muted/30 border-b border-border/60 hover:bg-muted/50 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isCollapsed ? (
                      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                    )}
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                      <BookOpen className="h-4 w-4" />
                    </span>
                    <h2 className="text-base font-bold tracking-tight text-foreground truncate">
                      {group.subjectName}
                    </h2>
                    <span className="text-[11px] font-semibold text-muted-foreground bg-background border border-border/70 px-2 py-0.5 rounded-full shrink-0">
                      {group.topics.length} {group.topics.length === 1 ? 'topic' : 'topics'}
                    </span>
                  </div>
                </button>

                {/* Compact Topic Names (inline flex wrap, no extra space) */}
                {!isCollapsed && (
                  <div className="px-5 py-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                    {group.topics.map((topic: any) => (
                      <Link
                        key={topic._id}
                        to={`/subjects/${group.subjectId}?topic=${topic._id}`}
                        className="inline-flex items-center gap-1.5 py-0.5 text-sm text-foreground hover:text-primary transition-colors max-w-full"
                      >
                        <Star className="h-3.5 w-3.5 text-amber-500 fill-current shrink-0" />
                        <span className="truncate font-medium">{topic.title}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}