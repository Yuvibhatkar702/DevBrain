import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { format, subDays, isSameDay, parseISO, getDaysInMonth } from 'date-fns';
import { ArrowRight, Flame, Clock, BookOpen, Trophy, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const { data: studySessions = [], isLoading } = useQuery({
    queryKey: ['study-sessions', 'all'],
    queryFn: async () => {
      const res = await api.get('/study-sessions');
      return res.data;
    }
  });

  const { data: subjects = [], isLoading: isLoadingSubjects } = useQuery({
    queryKey: ['technologies'],
    queryFn: async () => {
      const res = await api.get('/technologies');
      return res.data;
    }
  });

  const { data: gamification } = useQuery({
    queryKey: ['gamification-overview'],
    queryFn: async () => ((await api.get('/gamification/overview')) as any).data,
  });

  const recentSubjects = useMemo(() => {
    return [...subjects]
      .sort((a: any, b: any) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())
      .slice(0, 3);
  }, [subjects]);

  const currentMonthIdx = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonthIdx);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);

  const fullMonthName = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][selectedMonth];

  const getDayActivity = (date: Date) => {
    const sessions = studySessions.filter((s: any) => isSameDay(parseISO(s.date), date));
    return { count: sessions.length, minutes: sessions.reduce((acc: number, s: any) => acc + (s.durationMinutes || 30), 0) };
  };

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(y => y - 1);
    } else {
      setSelectedMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(y => y + 1);
    } else {
      setSelectedMonth(m => m + 1);
    }
  };

  const totalPlatformMinutes = studySessions.reduce((acc: number, s: any) => acc + (s.durationMinutes || 30), 0);
  const totalPlatformHours = (totalPlatformMinutes / 60).toFixed(1);

  let streak = 0;
  let checkDate = new Date();
  for (let i = 0; i < 365; i++) {
    const { count } = getDayActivity(checkDate);
    if (count > 0) {
      streak++;
      checkDate = subDays(checkDate, 1);
    } else {
      if (i === 0) { checkDate = subDays(checkDate, 1); continue; }
      break;
    }
  }

  const daysInSelectedMonth = getDaysInMonth(new Date(selectedYear, selectedMonth, 1));
  const firstDayOfMonth = new Date(selectedYear, selectedMonth, 1).getDay();

  let activeDaysThisMonth = 0;
  let minutesThisMonth = 0;

  for (let d = 1; d <= daysInSelectedMonth; d++) {
    const act = getDayActivity(new Date(selectedYear, selectedMonth, d));
    if (act.minutes > 0) {
      activeDaysThisMonth++;
      minutesThisMonth += act.minutes;
    }
  }

  const monthConsistency = Math.round((activeDaysThisMonth / daysInSelectedMonth) * 100) || 0;
  const dailyAvgMinutes = activeDaysThisMonth > 0 ? Math.round(minutesThisMonth / activeDaysThisMonth) : 0;
  const hoursThisMonth = (minutesThisMonth / 60).toFixed(1);

  const getHeatColor = (minutes: number) => {
    if (minutes === 0) return 'transparent';
    if (minutes < 30) return isDark ? '#78350f' : '#fef3c7';
    if (minutes < 60) return isDark ? '#b45309' : '#fde68a';
    if (minutes < 120) return isDark ? '#d97706' : '#fbbf24';
    return '#ff9900';
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-6 bg-background max-w-7xl mx-auto w-full">
        <div className="animate-pulse space-y-6">
          <div className="h-14 w-1/2 bg-muted rounded-xl" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-muted rounded-2xl" />)}
          </div>
          <div className="h-64 bg-muted rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background">
      <div className="px-4 sm:px-8 py-6 max-w-7xl mx-auto space-y-7">
        {/* GREETING & RESUME ACTION */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-card-foreground">
              {greeting},{' '}
              <span className="bitc-gradient-text">{user?.name?.split(' ')[0] || 'Scholar'}</span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Pick up right where you left off.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {recentSubjects[0] ? (
              <button
                onClick={() => navigate(`/subjects/${recentSubjects[0]._id}`)}
                className="bitc-gradient-btn px-6 py-3 text-sm font-medium inline-flex items-center gap-2 shadow-md shadow-orange-500/20 cursor-pointer"
              >
                Resume {recentSubjects[0].name} <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={() => navigate('/technologies')}
                className="bitc-gradient-btn px-6 py-3 text-sm font-medium inline-flex items-center gap-2 shadow-md shadow-orange-500/20 cursor-pointer"
              >
                Start Studying <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* 4 CORE METRIC CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-[#eff6ff] border border-[#dbeafe] text-[#34529e] flex items-center justify-center shrink-0">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-card-foreground">{totalPlatformHours}h</div>
              <div className="text-xs text-muted-foreground">Total Study Time</div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-[#fff7ed] border border-[#ffd7a8] text-[#f05100] flex items-center justify-center shrink-0">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-card-foreground">{streak} {streak === 1 ? 'Day' : 'Days'}</div>
              <div className="text-xs text-muted-foreground">Active Streak</div>
            </div>
          </div>

          <div
            onClick={() => navigate('/achievements')}
            className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center gap-3.5 cursor-pointer hover:border-[#ff9900] transition-colors"
          >
            <div className="h-10 w-10 rounded-xl bg-[#fff7ed] border border-[#ffd7a8] text-[#f05100] flex items-center justify-center shrink-0">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-card-foreground">Lvl {gamification?.level ?? 1}</div>
              <div className="text-xs text-muted-foreground">{gamification?.xp ?? 0} XP Earned</div>
            </div>
          </div>

          <div
            onClick={() => navigate('/technologies')}
            className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center gap-3.5 cursor-pointer hover:border-[#34529e] transition-colors"
          >
            <div className="h-10 w-10 rounded-xl bg-[#eff6ff] border border-[#dbeafe] text-[#34529e] flex items-center justify-center shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-card-foreground">{subjects.length}</div>
              <div className="text-xs text-muted-foreground">Active Subjects</div>
            </div>
          </div>
        </div>

        {/* MY SUBJECTS */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-card-foreground">
              My <span className="bitc-gradient-text">Subjects</span>
            </h2>
            <button
              onClick={() => navigate('/technologies')}
              className="px-4 py-1.5 rounded-full border border-border text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              View All Subjects →
            </button>
          </div>

          {isLoadingSubjects ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[1, 2, 3].map((_, i) => <div key={i} className="h-40 bg-muted rounded-2xl animate-pulse" />)}
            </div>
          ) : recentSubjects.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-3">
              <p className="text-sm text-muted-foreground">You haven't created any subjects yet.</p>
              <button
                onClick={() => navigate('/technologies')}
                className="bitc-gradient-btn px-6 py-2.5 text-xs font-medium cursor-pointer"
              >
                Create Your First Subject
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {recentSubjects.map((subject: any) => (
                <div
                  key={subject._id}
                  onClick={() => navigate(`/subjects/${subject._id}`)}
                  className="rounded-2xl border border-border bg-card p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#eff6ff] border border-[#dbeafe] text-[#34529e] text-[11px] font-semibold">
                        {subject.moduleCount || 0} Phases
                      </span>
                      <span className="text-xs font-bold text-card-foreground">{subject.progress || 0}%</span>
                    </div>
                    <h3 className="text-lg font-bold text-card-foreground">{subject.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {subject.description || 'Open notes, code runner & DEVI AI Tutor'}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#ffcc00] to-[#ff9900]"
                        style={{ width: `${subject.progress || 0}%` }}
                      />
                    </div>
                    <div className="w-full py-2 rounded-full bg-gradient-to-r from-[#ffcc00] to-[#ff9900] text-[#1e293b] text-xs font-medium text-center">
                      Continue Studying →
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* STUDY CONSISTENCY CALENDAR */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#34529e]">Study Activity</span>
              <h2 className="text-xl font-bold text-card-foreground mt-1">Monthly Consistency</h2>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Active study minutes are tracked automatically while you study.
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex justify-between border-b border-border pb-2 text-xs">
                <span className="font-medium text-muted-foreground">Month Consistency</span>
                <span className="font-bold text-card-foreground">{monthConsistency}%</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2 text-xs">
                <span className="font-medium text-muted-foreground">Daily Average</span>
                <span className="font-bold text-card-foreground">{dailyAvgMinutes} min</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2 text-xs">
                <span className="font-medium text-muted-foreground">Total This Month</span>
                <span className="font-bold text-card-foreground">{hoursThisMonth} hrs</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-card-foreground">
                {fullMonthName} {selectedYear}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrevMonth}
                  className="p-2 rounded-full border border-border hover:bg-muted transition-colors"
                  title="Previous month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={handleNextMonth}
                  className="p-2 rounded-full border border-border hover:bg-muted transition-colors"
                  title="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 mb-1.5">
              {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
                <div key={day} className="text-center text-[10px] font-bold tracking-wider text-muted-foreground pb-1">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                <div key={`empty-${i}`} className="h-9 w-full" />
              ))}
              {Array.from({ length: daysInSelectedMonth }, (_, i) => {
                const day = i + 1;
                const date = new Date(selectedYear, selectedMonth, day);
                const { minutes } = getDayActivity(date);
                const isToday = isSameDay(date, new Date());
                const bgColor = getHeatColor(minutes);
                const isInactive = minutes === 0;

                return (
                  <div
                    key={day}
                    className="h-9 w-full rounded-lg flex items-center justify-center text-xs font-semibold transition-opacity hover:opacity-80"
                    style={{
                      background: bgColor,
                      border: isToday ? '2px solid #34529e' : isInactive ? '1px solid var(--border)' : 'none',
                      color: isInactive ? 'var(--muted-foreground)' : '#1e293b',
                    }}
                    title={`${format(date, 'MMM d')}: ${minutes > 0 ? `${minutes} min` : 'No activity'}`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
