import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';

interface ContinueLearningCardProps {
  subjects: any[];
  isLoadingSubjects: boolean;
}

export function ContinueLearningCard({ subjects, isLoadingSubjects }: ContinueLearningCardProps) {
  const navigate = useNavigate();

  const { data: recentTopics = [], isLoading: isLoadingRecent } = useQuery({
    queryKey: ['recent-topics'],
    queryFn: async () => {
      const res: any = await api.get('/topics/recent');
      return res.data || [];
    },
  });

  const latestTopic = recentTopics[0];
  const topicTechId =
    typeof latestTopic?.module?.technology === 'object'
      ? latestTopic.module.technology._id
      : latestTopic?.module?.technology;

  const matchedSubject = useMemoSubject(subjects, topicTechId);

  const resumeUrl =
    latestTopic && topicTechId
      ? `/subjects/${topicTechId}?topic=${latestTopic._id}`
      : matchedSubject
        ? `/subjects/${matchedSubject._id}`
        : '/technologies';

  const isLoading = isLoadingSubjects || isLoadingRecent;

  return (
    <section
      aria-labelledby="continue-learning-heading"
      className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 id="continue-learning-heading" className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Continue Learning
        </h2>
        <BookOpen className="h-4 w-4 text-muted-foreground" />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <div className="h-5 w-2/3 bg-muted rounded animate-pulse" />
          <div className="h-4 w-1/2 bg-muted rounded animate-pulse" />
          <div className="h-9 w-full bg-muted rounded-xl animate-pulse" />
        </div>
      ) : !matchedSubject && !latestTopic ? (
        <div className="space-y-3 py-1">
          <p className="text-sm font-medium text-foreground">No recent learning activity yet</p>
          <p className="text-xs text-muted-foreground">
            Create or open a subject to start building your study momentum.
          </p>
          <button
            type="button"
            onClick={() => navigate('/technologies')}
            className="w-full h-9 rounded-xl bg-primary text-primary-foreground text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
          >
            Start Learning <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-muted-foreground">
              {matchedSubject?.name || 'Active Subject'}
            </div>
            <div className="text-base font-bold text-card-foreground line-clamp-1">
              {latestTopic?.title || matchedSubject?.name}
            </div>
            {latestTopic?.module?.title && (
              <div className="text-xs text-muted-foreground line-clamp-1">
                {latestTopic.module.title}
              </div>
            )}
          </div>

          {typeof matchedSubject?.progress === 'number' && (
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>Subject progress</span>
                <span className="font-semibold text-foreground">{matchedSubject.progress}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-foreground transition-all"
                  style={{ width: `${matchedSubject.progress}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate(resumeUrl)}
            className="w-full h-9 rounded-xl bg-primary text-primary-foreground text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
          >
            Resume Learning <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </section>
  );
}

function useMemoSubject(subjects: any[], targetId?: string) {
  return React.useMemo(() => {
    if (!subjects || subjects.length === 0) return null;
    if (targetId) {
      const found = subjects.find((s: any) => s._id === targetId);
      if (found) return found;
    }
    return [...subjects].sort(
      (a: any, b: any) =>
        new Date(b.updatedAt || b.createdAt).getTime() -
        new Date(a.updatedAt || a.createdAt).getTime()
    )[0];
  }, [subjects, targetId]);
}
