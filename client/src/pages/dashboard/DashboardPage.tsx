import React, { useState, useMemo } from 'react';
import {
  Flame, Clock, TrendingUp, Activity,
  ChevronLeft, ChevronRight, Sparkles, Calendar,
  Code2, Brain, FolderKanban, Zap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import { format, subDays, isSameDay, parseISO, getDaysInMonth } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { SEO } from '@/components/SEO';
import { motion } from 'framer-motion';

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

  // Sort subjects by updatedAt or fallback to showing the first 3
  const recentSubjects = useMemo(() => {
    return [...subjects]
      .sort((a: any, b: any) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())
      .slice(0, 3);
  }, [subjects]);

  // ---- Heatmap state ----
  const currentMonthIdx = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonthIdx);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [hoveredDay, setHoveredDay] = useState<{ date: Date; minutes: number; count: number } | null>(null);
  
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const monthName = MONTHS[selectedMonth];
  const fullMonthName = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][selectedMonth];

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

  const resetToCurrentMonth = () => {
    setSelectedMonth(currentMonthIdx);
    setSelectedYear(currentYear);
  };

  // ---- Global Stats ----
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

  // ---- Selected Month Stats ----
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

  const monthConsistency = Math.round((activeDaysThisMonth / daysInSelectedMonth) * 100);
  const dailyAvgMinutes = activeDaysThisMonth > 0 ? Math.round(minutesThisMonth / activeDaysThisMonth) : 0;
  const hoursThisMonth = (minutesThisMonth / 60).toFixed(1);

  const getHeatColor = (minutes: number) => {
    if (minutes === 0) return isDark ? 'rgba(255,255,255,0.04)' : '#f1f5f9';
    if (minutes < 30) return isDark ? '#065f46' : '#bbf7d0';
    if (minutes < 60) return isDark ? '#059669' : '#4ade80';
    if (minutes < 120) return isDark ? '#10b981' : '#22c55e';
    return isDark ? '#34d399' : '#16a34a';
  };

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-12 rounded-xl" style={{ background: 'var(--muted)', width: '40%' }} />
          <div className="h-64 rounded-2xl" style={{ background: 'var(--muted)' }} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar" style={{ background: 'var(--background)' }}>
      <div className="max-w-6xl mx-auto p-5 sm:p-7 lg:p-8 space-y-10 pb-20">
        
        {/* =========================================
            ACTIVITY & PLATFORM CONSISTENCY WIDGET
        ========================================= */}
        <div className="space-y-6 animate-fade-in-up">
          
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <Activity className="h-5 w-5" style={{ color: '#10b981' }} />
                <h2 className="text-[15px] font-bold tracking-wider uppercase" style={{ color: 'var(--foreground)' }}>
                  Activity & Platform Consistency
                </h2>
              </div>
              <p className="text-[13px]" style={{ color: 'var(--muted-foreground)' }}>
                Track your daily study velocity, active streaks, and learning time
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <button 
                onClick={resetToCurrentMonth}
                className="px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors hover:bg-white/5 border"
                style={{ borderColor: 'var(--border)', color: 'var(--foreground)', background: 'transparent' }}
              >
                All Months
              </button>
              
              <div className="flex items-center rounded-full px-1.5 py-1 text-[13px] font-bold border" style={{ borderColor: 'var(--border)', background: 'transparent' }}>
                <button onClick={handlePrevMonth} className="px-3 py-1 rounded-full hover:bg-white/5 flex items-center gap-1" style={{ color: 'var(--foreground)' }}>
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
                <span className="px-3 min-w-[100px] text-center" style={{ color: '#10b981' }}>
                  {monthName} {selectedYear}
                </span>
                <button onClick={handleNextMonth} className="px-3 py-1 rounded-full hover:bg-white/5 flex items-center gap-1" style={{ color: 'var(--foreground)' }}>
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* 4 Stat Cards Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: TOTAL TIME */}
            <div className="rounded-2xl p-4 border flex items-center gap-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <div className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: 'rgba(16,185,129,0.1)' }}>
                <Clock className="h-5 w-5" style={{ color: '#10b981' }} />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider mb-1" style={{ color: 'var(--muted-foreground)' }}>TOTAL TIME LOGGED</p>
                <p className="text-xl font-bold" style={{ color: 'var(--foreground)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  {totalPlatformHours} hrs
                </p>
              </div>
            </div>

            {/* Card 2: STREAK */}
            <div className="rounded-2xl p-4 border flex items-center gap-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <div className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: 'rgba(245,158,11,0.1)' }}>
                <Flame className="h-5 w-5" style={{ color: '#f59e0b' }} />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider mb-1 uppercase" style={{ color: 'var(--muted-foreground)' }}>Active Streak</p>
                <p className="text-xl font-bold" style={{ color: 'var(--foreground)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  {streak} {streak === 1 ? 'Day' : 'Days'}
                </p>
              </div>
            </div>

            {/* Card 3: CONSISTENCY */}
            <div className="rounded-2xl p-4 border flex items-center gap-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <div className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: 'rgba(59,130,246,0.1)' }}>
                <TrendingUp className="h-5 w-5" style={{ color: '#3b82f6' }} />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider mb-1 uppercase" style={{ color: 'var(--muted-foreground)' }}>{monthName} Consistency</p>
                <p className="text-xl font-bold" style={{ color: 'var(--foreground)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  {monthConsistency}%
                </p>
              </div>
            </div>

            {/* Card 4: DAILY AVG */}
            <div className="rounded-2xl p-4 border flex items-center gap-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <div className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: 'rgba(168,85,247,0.1)' }}>
                <Zap className="h-5 w-5" style={{ color: '#a855f7' }} />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider mb-1 uppercase" style={{ color: 'var(--muted-foreground)' }}>Speed / Daily Avg</p>
                <p className="text-xl font-bold" style={{ color: 'var(--foreground)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  {dailyAvgMinutes} min/day
                </p>
              </div>
            </div>
          </div>

          {/* Calendar Heatmap Container */}
          <div className="rounded-2xl border p-6" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            
            {/* Calendar Header */}
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold" style={{ color: 'var(--foreground)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                {fullMonthName} {selectedYear} Activity Calendar
              </h3>
              <div className="text-[13px] font-medium" style={{ color: 'var(--muted-foreground)' }}>
                Active: <span style={{ color: 'var(--foreground)' }}>{activeDaysThisMonth}/{daysInSelectedMonth}d</span> &nbsp;
                Total: <span style={{ color: '#10b981' }}>{hoursThisMonth}h</span>
              </div>
            </div>

            {/* Calendar Grid Wrapper */}
            <div className="max-w-2xl mx-auto mb-10">
              {/* Days of week */}
              <div className="grid grid-cols-7 gap-3 mb-3">
                {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day) => (
                  <div key={day} className="text-center text-[11px] font-bold tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                    {day}
                  </div>
                ))}
              </div>

              {/* Day cells */}
              <div className="grid grid-cols-7 gap-3">
                {/* Empty offset days */}
                {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                  <div key={`empty-${i}`} className="h-12 rounded-xl" />
                ))}

                {/* Actual days */}
                {Array.from({ length: daysInSelectedMonth }, (_, i) => {
                  const day = i + 1;
                  const date = new Date(selectedYear, selectedMonth, day);
                  const { count, minutes } = getDayActivity(date);
                  const isToday = isSameDay(date, new Date());
                  const bgColor = getHeatColor(minutes);
                  const isInactive = minutes === 0;
                  const textColor = isInactive
                    ? (isDark ? 'rgba(255,255,255,0.4)' : '#64748b')
                    : (isDark || minutes >= 60 ? '#fff' : '#14532d');
                  const borderColor = isToday
                    ? '#3b82f6'
                    : (isInactive && !isDark ? '#e2e8f0' : 'transparent');

                  return (
                    <div
                      key={day}
                      className="h-12 flex flex-col items-center justify-center rounded-xl cursor-pointer transition-transform hover:scale-110"
                      style={{
                        background: bgColor,
                        border: `1.5px solid ${borderColor}`,
                        boxShadow: minutes > 0 ? '0 4px 12px rgba(0,0,0,0.1)' : 'none'
                      }}
                      title={`${format(date, 'MMM d')}: ${minutes > 0 ? `${minutes} min` : 'No activity'}`}
                    >
                      <span
                        className="text-[13px] font-semibold"
                        style={{ color: textColor }}
                      >
                        {day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer / Legend */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t" style={{ borderColor: 'var(--border)' }}>
              <p className="text-[13px]" style={{ color: 'var(--muted-foreground)' }}>
                Hover over any day square to inspect duration & study speed
              </p>
              
              <div className="flex items-center gap-2 text-[12px] font-medium" style={{ color: 'var(--muted-foreground)' }}>
                <span>Less</span>
                {(isDark
                  ? ['rgba(255,255,255,0.04)', '#065f46', '#059669', '#10b981', '#34d399']
                  : ['#f1f5f9', '#bbf7d0', '#4ade80', '#22c55e', '#16a34a']
                ).map((c, i) => (
                  <div
                    key={i}
                    className="h-4 w-5 rounded-[4px]"
                    style={{
                      background: c,
                      border: !isDark && i === 0 ? '1px solid #e2e8f0' : 'none'
                    }}
                  />
                ))}
                <span>More (2+ hrs)</span>
              </div>
            </div>

          </div>

        </div>

        {/* ===== RECENT SUBJECTS ===== */}
        <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex justify-between items-center mb-4">
            <h2
              className="text-base font-bold"
              style={{ color: 'var(--foreground)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Recent Subjects
            </h2>
            <button 
              onClick={() => navigate('/technologies')}
              className="text-xs font-semibold text-primary hover:underline"
            >
              View All
            </button>
          </div>
          
          {isLoadingSubjects ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[1, 2, 3].map((_, i) => (
                <div key={i} className="h-24 rounded-2xl animate-pulse" style={{ background: 'var(--muted)' }} />
              ))}
            </div>
          ) : recentSubjects.length === 0 ? (
            <div className="p-6 rounded-2xl border border-dashed flex flex-col items-center justify-center gap-2 text-center" style={{ borderColor: 'var(--border)' }}>
              <p className="text-sm text-muted-foreground">No recent subjects found.</p>
              <button 
                onClick={() => navigate('/technologies')}
                className="text-sm font-medium text-primary hover:underline"
              >
                Create your first subject
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {recentSubjects.map((subject: any, idx: number) => (
                <motion.button
                  key={subject._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1, type: "spring", stiffness: 300, damping: 24 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(`/subjects/${subject._id}`)}
                  className="flex items-center gap-3 p-4 rounded-2xl border text-left cursor-pointer transition-colors"
                  style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = subject.color || '#8b5cf6';
                    e.currentTarget.style.background = `${subject.color || '#8b5cf6'}10`;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.background = 'var(--card)';
                  }}
                >
                  <div
                    className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0 transition-transform"
                    style={{ background: `${subject.color || '#8b5cf6'}18`, color: subject.color || '#8b5cf6' }}
                  >
                    <FolderKanban className="h-6 w-6" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <span className="text-[14px] font-bold truncate block" style={{ color: 'var(--foreground)' }}>
                      {subject.name}
                    </span>
                    <span className="text-[12px] text-muted-foreground truncate block mt-0.5">
                      {subject.moduleCount || subject.modules?.length || 0} Phases
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
