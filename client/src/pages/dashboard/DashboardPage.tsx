import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import { format, subDays, isSameDay, parseISO, getDaysInMonth } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme } = useTheme();
  // We're forcing a light/warm aesthetic for this editorial redesign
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

  const recentSubjects = useMemo(() => {
    return [...subjects]
      .sort((a: any, b: any) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())
      .slice(0, 3);
  }, [subjects]);

  const currentMonthIdx = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonthIdx);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const monthName = MONTHS[selectedMonth];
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
    if (minutes === 0) return 'transparent'; // No background for 0 minutes to blend into page
    if (minutes < 30) return isDark ? '#4A3D2E' : '#E8DED1';
    if (minutes < 60) return isDark ? '#6B5A42' : '#D5C5B1';
    if (minutes < 120) return isDark ? '#8B7355' : '#BAA68F';
    return isDark ? '#B8A48A' : '#8B7355';
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-8 lg:p-16 space-y-12 bg-background">
        <div className="animate-pulse space-y-8">
          <div className="h-16 w-3/4 max-w-2xl bg-muted" />
          <div className="h-px w-full bg-border" />
          <div className="h-64 bg-muted" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-background" style={{ animation: 'fadeIn 0.8s ease-out' }}>
      <div className="px-4 md:px-8 py-4 md:py-6 max-w-7xl mx-auto space-y-6 md:space-y-8">
        
        {/* =========================================
            HEADER & GLOBAL STATS
        ========================================= */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-border">
          <div>
            <h1 className="text-4xl md:text-5xl font-normal tracking-tight text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>
              {greeting}.
              <br />
              <span className="italic text-muted-foreground">{user?.name?.split(' ')[0] || 'Scholar'}</span>
            </h1>
          </div>
          
          {/* Subtle Metadata block aligned to the right/bottom */}
          <div className="flex flex-col gap-3 lg:text-right shrink-0">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground mb-1">Total Study Time</p>
              <p className="text-2xl font-light text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>
                {totalPlatformHours} <span className="text-base italic text-muted-foreground">hours</span>
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground mb-1">Active Streak</p>
              <p className="text-2xl font-light text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>
                {streak} <span className="text-base italic text-muted-foreground">{streak === 1 ? 'day' : 'days'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* THIN HORIZONTAL RULE */}
        <hr className="border-t border-border my-8" />

        {/* =========================================
            CALENDAR SECTION - Editorial style
        ========================================= */}
        <div className="grid lg:grid-cols-12 gap-8 mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          {/* LEFT: STATS */}
          <div className="lg:col-span-4 flex flex-col justify-between h-full space-y-6">
            <div className="mb-2 md:mb-4">
              <h2 className="text-lg md:text-xl font-bold tracking-[0.2em] uppercase text-foreground mb-2">
                Study Velocity
              </h2>
              <p className="text-[14px] md:text-[15px] text-muted-foreground leading-relaxed max-w-sm">
                A visual record of your daily learning intensity. Consistency over time builds profound mastery.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-[11px] font-semibold tracking-[0.1em] uppercase text-muted-foreground">Month Consistency</span>
                <span className="text-sm font-medium text-foreground">{monthConsistency}%</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-[11px] font-semibold tracking-[0.1em] uppercase text-muted-foreground">Daily Average</span>
                <span className="text-sm font-medium text-foreground">{dailyAvgMinutes} min</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-[11px] font-semibold tracking-[0.1em] uppercase text-muted-foreground">Total This Month</span>
                <span className="text-sm font-medium text-foreground">{hoursThisMonth} hrs</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="flex items-end justify-between mb-4 md:mb-6">
              <h3 className="text-3xl font-normal text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>
                {fullMonthName} {selectedYear}
              </h3>

              <div className="flex items-center gap-6">
                <button 
                  onClick={handlePrevMonth} 
                  className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors"
                >
                  Previous
                </button>
                <button 
                  onClick={handleNextMonth} 
                  className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors"
                >
                  Next
                </button>
              </div>
            </div>

            {/* Clean Grid Calendar, no outer borders */}
            <div className="w-full">
              <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
                {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day) => (
                  <div key={day} className="text-center text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground border-b border-border pb-1">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 sm:gap-2">
                {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                  <div key={`empty-${i}`} className="h-10 sm:h-12 md:h-14 lg:h-16 w-full" />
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
                      className="h-10 sm:h-12 md:h-14 lg:h-16 w-full flex items-center justify-center transition-opacity hover:opacity-70 group cursor-default"
                      style={{
                        background: bgColor,
                        border: isToday && isInactive ? '1px solid var(--foreground)' : (isInactive ? '1px solid var(--border)' : 'none')
                      }}
                      title={`${format(date, 'MMM d')}: ${minutes > 0 ? `${minutes} min` : 'No activity'}`}
                    >
                      <span
                        className="text-[12px] font-medium"
                        style={{ color: isInactive ? 'var(--muted-foreground)' : (isDark ? '#1A1816' : '#FDFBF7') }}
                      >
                        {day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="mt-4 flex justify-end">
               <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground">
                 Intensity Legend: Light to Dark
               </p>
            </div>
          </div>
        </div>

        {/* THIN HORIZONTAL RULE */}
        <hr className="border-t border-border my-4 md:my-6" />

        {/* =========================================
            RECENT SUBJECTS
        ========================================= */}
        <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-3xl font-normal text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>
              Current Focus
            </h2>
            <button 
              onClick={() => navigate('/technologies')}
              className="text-[10px] font-semibold tracking-[0.15em] uppercase text-foreground border-b border-foreground hover:text-accent hover:border-accent transition-colors pb-1"
            >
              View Complete Index
            </button>
          </div>
          
          {isLoadingSubjects ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((_, i) => (
                <div key={i} className="h-32 bg-muted animate-pulse" />
              ))}
            </div>
          ) : recentSubjects.length === 0 ? (
            <div className="py-16 text-center border-y border-border">
              <p className="text-sm font-medium text-muted-foreground mb-4">You have not commenced any subjects yet.</p>
              <button 
                onClick={() => navigate('/technologies')}
                className="text-xs font-semibold uppercase tracking-widest text-foreground hover:text-accent transition-colors underline underline-offset-4"
              >
                Begin a new subject
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-8">
              {recentSubjects.map((subject: any) => (
                <div
                  key={subject._id}
                  className="group cursor-pointer"
                  onClick={() => navigate(`/subjects/${subject._id}`)}
                >
                  <div className="h-px w-full bg-border mb-3 transition-colors group-hover:bg-foreground" />
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground">
                      Module Count
                    </span>
                    <span className="text-[10px] font-bold text-foreground">
                      {String(subject.moduleCount || subject.modules?.length || 0).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="text-xl font-normal text-foreground leading-tight group-hover:text-accent transition-colors" style={{ fontFamily: "'Playfair Display', serif" }}>
                    {subject.name}
                  </h3>
                  <div className="mt-3 text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                    Continue learning →
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
