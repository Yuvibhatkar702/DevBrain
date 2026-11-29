import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Code, BookOpen, Brain, MessageSquare, Globe, FolderOpen, Loader2, ArrowUpRight } from 'lucide-react';
import { Input, Card, CardContent } from '@/components/ui';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';

type SearchTab = 'All' | 'Technologies' | 'Topics' | 'Notes' | 'DSA' | 'Interview' | 'Resources';

export default function SearchPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchTab>('All');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  const { data, isFetching } = useQuery({
    queryKey: ['global-search', debouncedQuery],
    queryFn: async () => {
      const res: any = await api.get(`/search?q=${encodeURIComponent(debouncedQuery)}`);
      return res.data;
    },
    enabled: debouncedQuery.length > 0,
  });

  const tabs: SearchTab[] = ['All', 'Technologies', 'Topics', 'Notes', 'DSA', 'Interview', 'Resources'];

  const items = React.useMemo(() => {
    if (!data || !debouncedQuery) return [];
    const list: Array<{ type: SearchTab; label: string; title: string; snippet: string; path: string; icon: React.ReactNode }> = [];

    for (const t of data.technologies || []) {
      list.push({
        type: 'Technologies',
        label: 'Subject',
        title: t.name,
        snippet: t.description || 'Technology roadmap & study workspace',
        path: `/subjects/${t._id}`,
        icon: <FolderOpen className="h-5 w-5 text-indigo-500" />,
      });
    }
    for (const top of data.topics || []) {
      const techId = top.module?.technology;
      list.push({
        type: 'Topics',
        label: 'Topic',
        title: top.title,
        snippet: (top.content || '').replace(/<[^>]*>/g, '').slice(0, 140) || 'Open topic notes & code editor',
        path: techId ? `/subjects/${techId}?topicId=${top._id}` : '/technologies',
        icon: <BookOpen className="h-5 w-5 text-emerald-500" />,
      });
    }
    for (const n of data.notes || []) {
      list.push({
        type: 'Notes',
        label: 'Note',
        title: n.title,
        snippet: (n.content || '').replace(/<[^>]*>/g, '').slice(0, 140) || 'Personal note',
        path: `/notes/${n._id}`,
        icon: <BookOpen className="h-5 w-5 text-amber-500" />,
      });
    }
    for (const d of data.dsaProblems || []) {
      list.push({
        type: 'DSA',
        label: 'DSA',
        title: d.title,
        snippet: `${d.platform || 'DSA'} • ${d.difficulty || 'medium'}${d.topic ? ` • ${d.topic}` : ''}`,
        path: `/dsa/${d._id}`,
        icon: <Code className="h-5 w-5 text-blue-500" />,
      });
    }
    for (const iq of data.interviewQuestions || []) {
      list.push({
        type: 'Interview',
        label: 'Interview',
        title: iq.question,
        snippet: (iq.answer || '').slice(0, 140) || `${iq.category || 'Technical'} • ${iq.difficulty || 'medium'}`,
        path: `/interview/${iq._id}`,
        icon: <MessageSquare className="h-5 w-5 text-purple-500" />,
      });
    }
    for (const r of data.resources || []) {
      list.push({
        type: 'Resources',
        label: 'Resource',
        title: r.title,
        snippet: r.notes || r.url,
        path: '/resources',
        icon: <Globe className="h-5 w-5 text-cyan-500" />,
      });
    }

    return activeTab === 'All' ? list : list.filter(item => item.type === activeTab);
  }, [data, debouncedQuery, activeTab]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="desk-page max-w-4xl mx-auto space-y-6 p-6">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          autoFocus
          className="pl-12 h-14 text-lg rounded-xl bg-card border shadow-sm"
          placeholder="Search subjects, topics, notes, DSA problems, interview Qs..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        {isFetching && <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 animate-spin text-muted-foreground" />}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors ${activeTab === tab ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-3 pt-2">
        {debouncedQuery ? (
          isFetching && items.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">Searching your workspace...</div>
          ) : items.length > 0 ? (
            items.map((r, i) => (
              <Card
                key={`${r.type}-${i}`}
                onClick={() => navigate(r.path)}
                className="cursor-pointer hover:border-foreground/40 transition-colors"
              >
                <CardContent className="p-4 flex gap-4 items-start justify-between">
                  <div className="flex gap-4 items-start">
                    <div className="p-2 rounded-lg bg-muted shrink-0">{r.icon}</div>
                    <div>
                      <h3 className="font-semibold text-base">{r.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">{r.snippet}</p>
                      <span className="text-[11px] font-semibold text-primary uppercase tracking-wider mt-2 inline-block">{r.label}</span>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>No results found for "{debouncedQuery}"</p>
            </div>
          )
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <Brain className="h-12 w-12 mx-auto mb-4 opacity-20" />
            <p>Start typing to search your entire knowledge base</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
