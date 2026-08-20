import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bookmark, Code, BookOpen, Brain, ExternalLink } from 'lucide-react';
import { Card, CardContent, Button } from '@/components/ui';

export default function BookmarksPage() {
  const [activeTab, setActiveTab] = useState('All');
  const tabs = ['All', 'Resources', 'Topics', 'Questions', 'Notes', 'Projects', 'DSA'];

  const bookmarks = [
    { id: '1', title: 'Two Sum Explanation', type: 'DSA', icon: <Code className="h-5 w-5 text-foreground" />, date: '2 days ago' },
    { id: '2', title: 'React Performance Tips', type: 'Resources', icon: <ExternalLink className="h-5 w-5 text-green-500" />, date: '1 week ago' },
    { id: '3', title: 'System Design Interview Prep', type: 'Notes', icon: <BookOpen className="h-5 w-5 text-orange-500" />, date: '3 weeks ago' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <Bookmark className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold tracking-tight">Bookmarks</h1>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-border/50">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`whitespace-nowrap px-4 py-2 text-sm font-medium transition-colors border-b-2 ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {bookmarks.map(b => (
          <Card key={b.id} className="group relative overflow-hidden transition-colors hover:border-primary/50">
            <CardContent className="p-5 flex gap-4">
              <div className="mt-1 p-2 rounded-lg bg-muted shrink-0">{b.icon}</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg leading-tight mb-1 truncate">{b.title}</h3>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{b.type}</span>
                  <span className="text-[10px] text-muted-foreground">{b.date}</span>
                </div>
              </div>
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:bg-red-500/10 hover:text-red-600"><Bookmark className="h-4 w-4 fill-current" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </motion.div>
  );
}