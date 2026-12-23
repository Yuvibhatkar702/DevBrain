import { useStudy } from '../tutor/useStudy';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format, parseISO, subDays } from 'date-fns';
import {
  AlertCircle,
  BookOpen,
  Clock,
  Flame,
  Trophy,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { TodaysStudyPlanCard } from './components/TodaysStudyPlanCard';
import { ContinueLearningCard } from './components/ContinueLearningCard';

interface StudySession {
  _id: string;
  date?: string;
  createdAt?: string;
  durationMinutes?: number;
}

interface SubjectItem {
  _id: string;
  name: string;
  description?: string;
  completedTopics?: number;
  totalTopics?: number;
  progress?: number;
  updatedAt?: string;
}

interface GamificationOverview {
  xp?: number;
  level?: number;
  streak?: number;
  currentStreak?: number;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function formatTotalStudyTime(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0m';
  const hours = Math.floor(totalMinutes / 60);
  const mins = Math.round(totalMinutes % 60);
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function DashboardPage() {
  const { user } = useAuth();
  const now = useMemo(() => new Date(), []);

  const {
    data: studySessions = [],
    isLoading: isLoadingSessions,
    isError: isSessionsError,
  } = useQuery<StudySession[]>({
    queryKey: ['study-sessions', 'all'],
    queryFn: async () => {
      const res: any = await api.get('/study-sessions');
      return Array.isArray(res?.data) ? res.data : [];
    },
  });

  const {
    data: subjects = [],
    isLoading: isLoadingSubjects,
    isError: isSubjectsError,
  } = useQuery<SubjectItem[]>({
    queryKey: ['technologies'],
    queryFn: async () => {
      const res: any = await api.get('/technologies');
      return Array.isArray(res?.data) ? res.data : [];
    },
  });

  const { data: gamification, isLoading: isLoadingGamification } = useQuery<GamificationOverview>({
    queryKey: ['gamification-overview'],
    queryFn: async () => {
      const res: any = await api.get('/gamification/overview');
      return res?.data || {};
    },
  });

  const firstName = useMemo(() => {
    const raw = user?.name?.trim();
    if (!raw) return 'Student';
    return raw.split(/\s+/)[0];
  }, [user?.name]);

  const totalMinutesAllTime = useMemo(
    () => studySessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0),
    [studySessions]
  );

  const activeDaySet = useMemo(() => {
    const set = new Set<string>();
    studySessions.forEach((s) => {
      const rawDate = s.date || s.createdAt;
      if (!rawDate) return;
      try {
        set.add(format(parseISO(rawDate), 'yyyy-MM-dd'));
      } catch {
        // Ignore malformed dates
      }
    });
    return set;
  }, [studySessions]);

  const computedStreak = useMemo(() => {
    const backendStreak = gamification?.currentStreak ?? gamification?.streak;
    if (typeof backendStreak === 'number') return backendStreak;
    let count = 0;
    let cursor = new Date();
    if (!activeDaySet.has(format(cursor, 'yyyy-MM-dd'))) {
      cursor = subDays(cursor, 1);
    }
    while (activeDaySet.has(format(cursor, 'yyyy-MM-dd'))) {
      count += 1;
      cursor = subDays(cursor, 1);
    }
    return count;
  }, [activeDaySet, gamification?.currentStreak, gamification?.streak]);

  const [goal,setGoal] = useStudy('goal', 300);
  const days = Array.from({length:7},(_,i)=>{
    const date = subDays(now,6-i);
    const minutes = studySessions.reduce((n,s)=>{
      const stamp = s.date || s.createdAt;
      const parsed = stamp && parseISO(stamp);
      return parsed && parsed.toDateString()===date.toDateString() ? n+(s.durationMinutes || 0) : n;
    },0);
    return {date, minutes};
  });
  const week = days.reduce((sum,d)=>sum+d.minutes,0);
  const peak = Math.max(1,...days.map(d=>d.minutes));
  const level = gamification?.level ?? 1;
  const xp = gamification?.xp ?? 0;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 px-4 pt-4 pb-10 sm:px-6 sm:pt-6 lg:px-8">
      {/* Section 1: Personalized Welcome */}
      <header className="flex flex-col gap-1 border-b border-border/60 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-sans text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            {getGreeting()}, {firstName} 👋
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
            Your learning space, your pace.
          </p>
        </div>
        <div className="text-xs font-medium text-muted-foreground">
          {format(now, 'EEEE, MMMM d, yyyy')}
        </div>
      </header>
      <section className="rounded-xl border bg-card p-5 space-y-3">
        <div className="flex flex-wrap justify-between gap-3 text-sm">
          <strong>Last 7 days · {Math.round(week)} / {goal} min</strong>
          <label>Weekly goal <select className="bg-card" value={goal} onChange={e=>setGoal(Number(e.target.value))}>
            {[60,150,300,420,600,900,1200].map(n=><option key={n} value={n}>{n} min</option>)}
          </select></label>
        </div>
        <progress aria-label="Weekly goal" className="w-full accent-violet-500 h-2" value={Math.min(goal,week)} max={goal}/>
        <div className="grid grid-cols-7 gap-2 text-center text-xs">
          {days.map(day=><div className="flex flex-col gap-1 justify-end" key={String(day.date)}>
            <span>{Math.round(day.minutes)}m</span>
            <div className="mx-auto w-2/3 max-w-12 rounded-t bg-primary" style={{height:Math.max(2,day.minutes/peak*58)}}/>
            {format(day.date,'EEE')}
          </div>)}
        </div>
      </section>

      {(isSessionsError || isSubjectsError) && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-xs text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>Some workspace metrics could not be loaded. Refresh to try again.</span>
        </div>
      )}

      {/* Sections 2, 3, 4: Main Focus + Continue Learning + Upcoming Revisions */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TodaysStudyPlanCard subjects={subjects} />
        </div>
        <div className="flex flex-col gap-6 lg:col-span-5">
          <ContinueLearningCard
            subjects={subjects}
            isLoadingSubjects={isLoadingSubjects}
          />
        </div>
      </div>

      {/* Section 5: Learning Overview */}
      <section aria-labelledby="learning-overview-heading" className="space-y-3">
        <h2
          id="learning-overview-heading"
          className="text-sm font-semibold tracking-tight text-foreground"
        >
          Learning Overview
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Active Subjects
              </span>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
              {isLoadingSubjects ? '—' : subjects.length}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Total Study Time
              </span>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
              {isLoadingSessions ? '—' : formatTotalStudyTime(totalMinutesAllTime)}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Active Study Streak
              </span>
              <Flame className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
              {isLoadingSessions && isLoadingGamification
                ? '—'
                : `${computedStreak} ${computedStreak === 1 ? 'day' : 'days'}`}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Level &amp; XP
              </span>
              <Trophy className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
              {isLoadingGamification ? '—' : `Lv. ${level}`}
            </p>
            <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
              {isLoadingGamification ? 'Loading...' : `${xp.toLocaleString()} XP`}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
