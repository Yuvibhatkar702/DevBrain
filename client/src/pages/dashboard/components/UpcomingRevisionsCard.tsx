import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { isBefore, startOfDay, parseISO } from 'date-fns';
import { ArrowRight, CalendarClock, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '@/lib/api';

export function UpcomingRevisionsCard() {
  const { data: dueItems = [], isLoading, isError } = useQuery({
    queryKey: ['revisions-due'],
    queryFn: async () => {
      const res: any = await api.get('/revisions/due');
      return res.data || [];
    },
  });

  const todayStart = startOfDay(new Date());
  const overdueItems = dueItems.filter((item: any) =>
    item.nextRevisionDate ? isBefore(parseISO(item.nextRevisionDate), todayStart) : false
  );

  const getItemRoute = (rev: any) => {
    if (rev.itemType === 'dsa') return `/dsa/${rev.itemId}`;
    if (rev.itemType === 'interview') return `/interview/${rev.itemId}`;
    return `/notes/${rev.itemId}`;
  };

  return (
    <section
      aria-labelledby="upcoming-revisions-heading"
      className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 id="upcoming-revisions-heading" className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
            Upcoming Revisions
          </h2>
          {overdueItems.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-[10px] font-semibold">
              {overdueItems.length} overdue
            </span>
          )}
        </div>
        <Link to="/revision" className="text-xs font-semibold text-muted-foreground hover:text-foreground">
          View all
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <div className="h-10 bg-muted rounded-xl animate-pulse" />
          <div className="h-10 bg-muted rounded-xl animate-pulse" />
        </div>
      ) : isError ? (
        <p className="text-xs text-muted-foreground">Could not load revision schedule.</p>
      ) : dueItems.length === 0 ? (
        <div className="flex items-center gap-2.5 py-2 text-xs text-muted-foreground">
          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>All caught up — nothing due for revision right now.</span>
        </div>
      ) : (
        <div className="space-y-2">
          {dueItems.slice(0, 3).map((rev: any) => {
            const isOverdue = rev.nextRevisionDate
              ? isBefore(parseISO(rev.nextRevisionDate), todayStart)
              : false;
            return (
              <Link
                key={rev._id}
                to={getItemRoute(rev)}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-3 py-2.5 hover:border-foreground/30 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CalendarClock className={`h-4 w-4 shrink-0 ${isOverdue ? 'text-red-500' : 'text-amber-500'}`} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-foreground capitalize truncate">
                      {rev.itemType} Review
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Level {rev.level ?? 0} • {isOverdue ? 'Overdue' : 'Due today'}
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              </Link>
            );
          })}
          {dueItems.length > 3 && (
            <Link
              to="/revision"
              className="block text-center text-xs font-medium text-muted-foreground hover:text-foreground pt-1"
            >
              +{dueItems.length - 3} more due items →
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
