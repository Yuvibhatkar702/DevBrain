import React from 'react';
import { motion } from 'framer-motion';
import { Star, ArrowRight, Zap, BookOpen } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../../lib/api';

export default function BookmarksPage() {
  const { data: topics = [], isLoading } = useQuery({
    queryKey: ['starred-topics'],
    queryFn: async () => {
      const res: any = await api.get('/topics/starred');
      return res.data || [];
    }
  });

  // Group topics by subject (technology)
  const groupedBySubject = React.useMemo(() => {
    const groups: Record<string, { subjectName: string; subjectId: string; topics: any[] }> = {};
    
    topics.forEach((topic: any) => {
      const subjectId = topic.module?.technology?._id || 'unknown';
      const subjectName = topic.module?.technology?.name || 'Unknown Subject';
      
      if (!groups[subjectId]) {
        groups[subjectId] = { subjectName, subjectId, topics: [] };
      }
      groups[subjectId].topics.push(topic);
    });

    return Object.values(groups);
  }, [topics]);

  return (
    <div className="desk-page max-w-5xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col gap-2 border-b-2 border-foreground pb-6 mb-6 mt-4">
        <div className="flex items-center gap-3 text-yellow-500 mb-1">
          <Star className="h-7 w-7 fill-current" />
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-foreground uppercase">Starred topics</h1>
        </div>
        <p className="text-lg text-muted-foreground font-serif">
          Your starred topics, organized by subject for quick interview prep & revision.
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
            Click the ⭐ star icon on any topic in your subjects to save it here for fast revision.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {groupedBySubject.map((group, groupIdx) => (
            <motion.div
              key={group.subjectId}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: groupIdx * 0.1 }}
            >
              {/* Subject Header */}
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border">
                <BookOpen className="h-5 w-5 text-primary" />
                <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">
                  {group.subjectName}
                </h2>
                <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                  {group.topics.length} {group.topics.length === 1 ? 'topic' : 'topics'}
                </span>
              </div>

              {/* Topic List for this Subject */}
              <div className="grid gap-3">
                {group.topics.map((topic: any, idx: number) => (
                  <Link
                    key={topic._id}
                    to={`/subjects/${group.subjectId}?topic=${topic._id}`}
                    className="block group"
                  >
                    <div className="flex items-center justify-between p-4 bg-card border border-border hover:border-primary/40 transition-colors gap-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <Star className="h-4 w-4 text-yellow-500 fill-current shrink-0" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                              {topic.module?.title || 'Phase'}
                            </span>
                          </div>
                          <h3 className="text-base md:text-lg font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors truncate">
                            {topic.title}
                          </h3>
                        </div>
                      </div>
                      
                      <div className="shrink-0 flex items-center gap-3">
                        {topic.isCompleted && (
                          <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Zap className="h-3 w-3 fill-current" /> Done
                          </span>
                        )}
                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transform group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}