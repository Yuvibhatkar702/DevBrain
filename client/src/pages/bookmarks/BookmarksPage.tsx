import React from 'react';
import { motion } from 'framer-motion';
import { Star, BookOpen, ExternalLink, ArrowRight, BookMarked, Zap } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { Card, CardContent } from '@/components/ui';

export default function BookmarksPage() {
  const { data: topics = [], isLoading } = useQuery({
    queryKey: ['starred-topics'],
    queryFn: async () => {
      const res = await api.get('/topics/starred');
      return res.data?.data || [];
    }
  });

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">
      <div className="flex flex-col gap-2 border-b-2 border-foreground pb-6 mb-8 mt-4">
        <div className="flex items-center gap-3 text-yellow-500 mb-2">
          <Star className="h-8 w-8 fill-current" />
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-foreground uppercase">Fast Revision</h1>
        </div>
        <p className="text-xl text-muted-foreground font-serif">
          Your curated list of important, starred topics for quick interview prep.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center p-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : topics.length === 0 ? (
        <div className="text-center py-24 border-y border-border/40">
          <Star className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-foreground">No starred topics yet</h3>
          <p className="text-muted-foreground mt-2 font-serif">
            Click the star icon on any topic in your subjects to save it here for fast revision.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {topics.map((topic: any, idx: number) => {
            const subjectId = topic.module?.technology?._id;
            
            return (
              <motion.div
                key={topic._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link to={`/subjects/${subjectId}?topic=${topic._id}`} className="block group">
                  <div className="flex flex-col md:flex-row md:items-center justify-between p-6 bg-card border border-border hover:border-primary/40 transition-colors shadow-sm gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded">
                          {topic.module?.technology?.name || 'Subject'}
                        </span>
                        <span className="text-muted-foreground text-xs">•</span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                          {topic.module?.title || 'Phase'}
                        </span>
                      </div>
                      <h3 className="text-2xl font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
                        {topic.title}
                      </h3>
                      {topic.isCompleted && (
                        <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-500 bg-emerald-500/10 w-fit px-2 py-0.5 rounded-full">
                          <Zap className="h-3 w-3 fill-current" /> Completed
                        </div>
                      )}
                    </div>
                    
                    <div className="shrink-0 flex items-center justify-end">
                      <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground group-hover:text-primary transition-colors">
                        Revise Now
                        <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}