import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Code, BookOpen, Brain, MessageSquare, Briefcase } from 'lucide-react';
import { Input, Card, CardContent } from '@/components/ui';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  const tabs = ['All', 'Technologies', 'Topics', 'Resources', 'Notes', 'DSA', 'Interview'];

  const results = query ? [
    { type: 'DSA', title: 'Two Sum', snippet: 'Given an array of integers...', icon: <Code className="h-5 w-5 text-blue-500" /> },
    { type: 'Note', title: 'React Hooks', snippet: 'useEffect dependencies...', icon: <BookOpen className="h-5 w-5 text-green-500" /> },
  ] : [];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-6 p-6">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-6 w-6 -translate-y-1/2 text-muted-foreground" />
        <Input 
          autoFocus
          className="pl-14 h-16 text-xl rounded-2xl bg-card border-2 shadow-md focus-visible:ring-primary" 
          placeholder="Search everything..." 
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === tab ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-4 pt-4">
        {query ? (
          results.length > 0 ? (
            results.map((r, i) => (
              <Card key={i} className="cursor-pointer hover:border-primary/50 transition-colors">
                <CardContent className="p-4 flex gap-4 items-start">
                  <div className="p-2 rounded-lg bg-muted">{r.icon}</div>
                  <div>
                    <h3 className="font-bold text-lg">{r.title}</h3>
                    <p className="text-muted-foreground">{r.snippet}</p>
                    <span className="text-xs font-semibold text-primary uppercase tracking-wider mt-2 block">{r.type}</span>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>No results found for "{query}"</p>
            </div>
          )
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <Search className="h-12 w-12 mx-auto mb-4 opacity-20" />
            <p>Start typing to search your entire knowledge base</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}