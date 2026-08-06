import React, { useState } from 'react';
import DashboardSkeleton from '../../components/skeletons/DashboardSkeleton';
import { Folder, Database, Code2, Cpu, Server, Plus, Sparkles, BookOpen, Activity, Trash2, Flame, Clock, Calendar, TrendingUp, Zap, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { format, subDays, isSameDay, parseISO, getDaysInMonth, addDays } from 'date-fns';

export default function DashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: response, isLoading } = useQuery({
    queryKey: ['technologies'],
    queryFn: async () => {
      const res = await api.get('/technologies');
      return res.data;
    }
  });

  const { data: studySessions = [] } = useQuery({
    queryKey: ['study-sessions', 'all'],
    queryFn: async () => {
      const res = await api.get('/study-sessions');
      return res.data;
    }
  });

  const createTechnologyMutation = useMutation({
    mutationFn: async (newTech: { name: string, color: string, icon: string }) => {
      const res = await api.post('/technologies', newTech);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Subject created!');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to create subject');
    }
  });

  const deleteTechnologyMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/technologies/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Subject deleted successfully');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to delete subject');
    }
  });

  const subjects = response || [];

  // Activity Heatmap & Consistency State (hooks must be before any early return)
  const currentMonthIdx = new Date().getMonth();
  const [selectedMonth, setSelectedMonth] = useState<number | 'all'>(currentMonthIdx);
  const [hoveredDay, setHoveredDay] = useState<{ date: Date; minutes: number; count: number } | null>(null);

  const handlePrevMonth = () => {
    if (selectedMonth === 'all') {
      setSelectedMonth(currentMonthIdx === 0 ? 11 : currentMonthIdx - 1);
    } else {
      setSelectedMonth(selectedMonth === 0 ? 11 : selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 'all') {
      setSelectedMonth(currentMonthIdx === 11 ? 0 : currentMonthIdx + 1);
    } else {
      setSelectedMonth(selectedMonth === 11 ? 0 : selectedMonth + 1);
    }
  };

  if (isLoading) return <DashboardSkeleton />;

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Helper to get total minutes & session count for a given date
  const getDayActivity = (date: Date) => {
    const sessions = studySessions.filter((s: any) => isSameDay(parseISO(s.date), date));
    const count = sessions.length;
    const minutes = sessions.reduce((acc: number, s: any) => acc + (s.durationMinutes || 30), 0);
    return { count, minutes };
  };

  // Calculate Overall Platform Stats
  const totalPlatformMinutes = studySessions.reduce((acc: number, s: any) => acc + (s.durationMinutes || 30), 0);
  const totalPlatformHours = (totalPlatformMinutes / 60).toFixed(1);

  // Calculate unique active days
  const activeDatesSet = new Set(studySessions.map((s: any) => format(parseISO(s.date), 'yyyy-MM-dd')));
  const totalActiveDays = activeDatesSet.size;
  const overallAvgMinutesPerDay = totalActiveDays > 0 ? Math.round(totalPlatformMinutes / totalActiveDays) : 0;

  // Calculate Active Streak
  let streak = 0;
  let checkDate = new Date();
  while (true) {
    const { count } = getDayActivity(checkDate);
    if (count > 0) {
      streak++;
      checkDate = subDays(checkDate, 1);
    } else {
      if (isSameDay(checkDate, new Date())) {
        checkDate = subDays(checkDate, 1);
        const yesterday = getDayActivity(checkDate);
        if (yesterday.count > 0) {
          continue;
        }
      }
      break;
    }
  }

  // Calculate Monthly Stats if a specific month is selected
  const currentYear = new Date().getFullYear();
  const getMonthStats = (monthIdx: number) => {
    const daysInMonth = getDaysInMonth(new Date(currentYear, monthIdx, 1));
    let activeDays = 0;
    let monthMinutes = 0;
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, monthIdx, day);
      const { count, minutes } = getDayActivity(date);
      if (count > 0) {
        activeDays++;
        monthMinutes += minutes;
      }
    }
    const consistencyRate = Math.round((activeDays / daysInMonth) * 100);
    const avgMinutesPerActiveDay = activeDays > 0 ? Math.round(monthMinutes / activeDays) : 0;
    return { activeDays, daysInMonth, monthMinutes, consistencyRate, avgMinutesPerActiveDay };
  };

  const selectedMonthStats = typeof selectedMonth === 'number' ? getMonthStats(selectedMonth) : null;

  const getIcon = (type: string) => {
    switch(type) {
      case 'react': return <Code2 className="h-6 w-6 text-white" />;
      case 'node': return <Server className="h-6 w-6 text-white" />;
      case 'database': return <Database className="h-6 w-6 text-white" />;
      case 'algo': return <Cpu className="h-6 w-6 text-white" />;
      case 'architecture': return <Folder className="h-6 w-6 text-white" />;
      default: return <Folder className="h-6 w-6 text-white" />;
    }
  };

  const openSubject = (subjectId: string) => {
    navigate(`/subjects/${subjectId}`);
  };

  // Assume technologies have modules/topics under them, or just use progress field
  // Wait, if backend returns just Technology, we might not have `topics` array populated unless we aggregate.
  // For now, assume progress field is calculated by backend or we just show 0 if not available
  const totalTopics = subjects.reduce((sum: number, s: any) => sum + (s.totalTopics || 0), 0);
  const completedTopics = subjects.reduce((sum: number, s: any) => sum + (s.completedTopics || 0), 0);

  return (
    <div className="relative min-h-screen w-full overflow-y-auto custom-scrollbar bg-background text-foreground">
      {/* Very subtle top gradient line for elegance */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-border to-transparent opacity-50" />
      
      <div className="relative z-10 space-y-16 max-w-6xl mx-auto pb-24 p-8 sm:p-12 lg:p-16">
        
        {/* Elegant Minimal Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 border-b border-border/50 pb-10">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground mb-4">
              Overview
            </h1>
            <p className="text-muted-foreground text-base max-w-xl font-normal leading-relaxed">
              Your personal syllabus tracker. Manage your progress, review notes, and stay consistent with your learning goals.
            </p>
          </div>
          
          {/* Refined Stats */}
          <div className="flex items-center gap-10 animate-in fade-in duration-1000 delay-300">
            <div className="flex flex-col">
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.2em] mb-2">Completion</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-medium text-foreground">{totalTopics > 0 ? Math.round((completedTopics/totalTopics)*100) : 0}%</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.2em] mb-2">Topics</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-medium text-foreground">{completedTopics}</span>
                <span className="text-sm text-muted-foreground">/ {totalTopics}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Subjects Grid */}
        <div>
          <div className="flex items-center justify-between mb-8 animate-in fade-in duration-1000 delay-200">
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Active Subjects</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 relative">
            {subjects.map((s: any, i: number) => {
              const totalTopics = s.totalTopics || 0;
              const completedTopics = s.completedTopics || 0;
              const progress = s.progress || (totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0);

              return (
                <div 
                  key={s._id}
                  onClick={() => openSubject(s._id)}
                  className="group relative rounded-xl bg-card border border-border hover:border-primary/50 transition-all duration-300 cursor-pointer overflow-hidden animate-in fade-in slide-in-from-bottom-4 shadow-sm"
                  style={{ animationDelay: `${300 + i * 100}ms`, animationFillMode: 'backwards' }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  {/* Delete Subject Button */}
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      if (confirm(`Are you sure you want to delete "${s.name}" and all its contents? This cannot be undone.`)) {
                        try {
                          await deleteTechnologyMutation.mutateAsync(s._id);
                        } catch (err) {
                          // Handled by mutation onError
                        }
                      }
                    }}
                    className="absolute top-3 right-3 p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10 hover:scale-105 hidden md:block"
                    title="Delete Subject"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>

                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div className={`h-12 w-12 rounded-xl ${s.color || 'bg-indigo-600'} flex items-center justify-center shadow-lg shadow-black/20 group-hover:scale-110 transition-transform duration-500`}>
                        {getIcon(s.icon || 'folder')}
                      </div>
                      <div className="px-3 py-1 rounded-full bg-muted border border-border text-xs font-medium text-muted-foreground">
                        {completedTopics} / {totalTopics} Completed
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                      {s.name}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-8 line-clamp-2">
                      {s.description || 'Track your progress and maintain your notes for this subject.'}
                    </p>

                    <div className="mt-auto">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-medium text-muted-foreground">Progress</span>
                        <span className="text-foreground font-semibold">{progress}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-700 ease-out ${progress === 100 ? 'bg-[#10B981]' : 'bg-primary'}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Add Subject Card */}
            <div 
              className="group relative rounded-xl bg-card/40 border border-dashed border-border hover:border-primary/50 hover:bg-card transition-all duration-300 cursor-pointer flex flex-col items-center justify-center min-h-[220px] animate-in fade-in slide-in-from-bottom-4 shadow-sm"
              style={{ animationDelay: `${300 + subjects.length * 100}ms`, animationFillMode: 'backwards' }}
              onClick={() => {
                const name = prompt("Enter the name of the new subject:");
                if (name && name.trim()) {
                  const colors = ['bg-indigo-600', 'bg-blue-600', 'bg-emerald-600', 'bg-rose-600', 'bg-purple-600', 'bg-amber-600', 'bg-cyan-600'];
                  const randomColor = colors[Math.floor(Math.random() * colors.length)];
                  createTechnologyMutation.mutate({
                    name: name.trim(),
                    color: randomColor,
                    icon: 'code'
                  });
                }
              }}
            >
              <div className="h-10 w-10 rounded-full bg-muted border border-border flex items-center justify-center mb-3 group-hover:scale-105 transition-transform duration-300">
                <Plus className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </div>
              <h3 className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">Add Subject</h3>
            </div>
          </div>
        </div>

        {/* Activity & Consistency Section */}
        <div className="mt-16 animate-in fade-in duration-1000 delay-500">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <Activity className="h-4 w-4 text-emerald-500" /> Activity & Platform Consistency
              </h2>
              <p className="text-xs text-muted-foreground mt-1">Track your daily study velocity, active streaks, and learning time</p>
            </div>

            {/* Clean Month Navigation Controller & All Months Toggle */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setSelectedMonth(selectedMonth === 'all' ? currentMonthIdx : 'all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                  selectedMonth === 'all'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 dark:text-emerald-400 shadow-sm'
                    : 'bg-card border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                All Months
              </button>

              <div className="flex items-center justify-between gap-2 bg-card border border-border rounded-xl px-3 py-1.5 shadow-sm">
                <button 
                  onClick={handlePrevMonth}
                  className="p-1 rounded-lg bg-muted text-foreground hover:bg-muted/80 transition-colors flex items-center gap-1 text-xs font-medium"
                  title="Previous Month"
                >
                  <ChevronLeft className="h-4 w-4" /> <span className="hidden sm:inline">Prev</span>
                </button>

                <span className="text-xs font-bold text-emerald-500 dark:text-emerald-400 uppercase tracking-wider px-2 min-w-[90px] text-center">
                  {selectedMonth === 'all' ? 'All Months' : `${MONTHS[selectedMonth as number]} ${currentYear}`}
                </span>

                <button 
                  onClick={handleNextMonth}
                  className="p-1 rounded-lg bg-muted text-foreground hover:bg-muted/80 transition-colors flex items-center gap-1 text-xs font-medium"
                  title="Next Month"
                >
                  <span className="hidden sm:inline">Next</span> <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Key Metrics Header Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 shadow-sm">
              <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase font-semibold">Total Time Logged</p>
                <p className="text-lg font-bold text-foreground">
                  {selectedMonthStats ? `${(selectedMonthStats.monthMinutes / 60).toFixed(1)} hrs` : `${totalPlatformHours} hrs`}
                </p>
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 shadow-sm">
              <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase font-semibold">Active Streak</p>
                <p className="text-lg font-bold text-foreground">{streak} {streak === 1 ? 'Day' : 'Days'}</p>
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 shadow-sm">
              <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/20">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase font-semibold">
                  {selectedMonth === 'all' ? 'Overall Consistency' : `${MONTHS[selectedMonth as number]} Consistency`}
                </p>
                <p className="text-lg font-bold text-foreground">
                  {selectedMonthStats ? `${selectedMonthStats.consistencyRate}%` : `${Math.min(100, Math.round((studySessions.length / 30) * 100))}%`}
                </p>
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 shadow-sm">
              <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-500 dark:text-purple-400 border border-purple-500/20">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase font-semibold">Speed / Daily Avg</p>
                <p className="text-lg font-bold text-foreground">
                  {selectedMonthStats ? `${selectedMonthStats.avgMinutesPerActiveDay} min/day` : `${overallAvgMinutesPerDay} min/day`}
                </p>
              </div>
            </div>
          </div>
          
          {/* Heatmap Card */}
          <div className="bg-card border border-border rounded-xl p-4 sm:p-6 overflow-hidden shadow-sm">
            {selectedMonth === 'all' ? (
              <div className="w-full overflow-x-auto custom-scrollbar pb-2">
                <div className="min-w-max flex flex-col">
                  {/* 12 Month Overview Grid */}
                  <div className="flex w-full justify-between items-start gap-1.5 md:gap-2 overflow-x-auto custom-scrollbar pb-2">
                    {MONTHS.map((monthName, mIdx) => {
                      const daysInM = getDaysInMonth(new Date(currentYear, mIdx, 1));
                      
                      const weekGroups: Date[][] = [];
                      let currentWeek: Date[] = [];
                      
                      for (let day = 1; day <= daysInM; day++) {
                        const date = new Date(currentYear, mIdx, day);
                        currentWeek.push(date);
                        if (date.getDay() === 6 || day === daysInM) {
                          weekGroups.push(currentWeek);
                          currentWeek = [];
                        }
                      }

                      return (
                        <div 
                          key={monthName}
                          onClick={() => setSelectedMonth(mIdx)}
                          className="flex-1 flex flex-col items-center p-2 rounded-xl border border-border bg-muted/50 shadow-sm hover:border-primary/50 cursor-pointer min-w-[64px] transition-all"
                        >
                          <span className="text-xs font-semibold mb-2.5 text-muted-foreground">
                            {monthName}
                          </span>

                          <div className="flex gap-[3px]">
                            {weekGroups.map((week, wIdx) => (
                              <div key={wIdx} className="flex flex-col gap-[3px]">
                                {wIdx === 0 && Array.from({ length: week[0].getDay() }).map((_, padIdx) => (
                                  <div key={`pad-${padIdx}`} className="w-3 h-3 opacity-0" />
                                ))}
                                
                                {week.map((date) => {
                                  const { count, minutes } = getDayActivity(date);
                                  let bgClass = 'bg-muted dark:bg-[#161B22]'; 
                                  if (count > 0 || minutes > 0) {
                                    if (minutes < 30) bgClass = 'bg-[#0E4429]';
                                    else if (minutes < 60) bgClass = 'bg-[#006D32]';
                                    else if (minutes < 120) bgClass = 'bg-[#26A641]';
                                    else bgClass = 'bg-[#39D353]';
                                  }
                                  
                                  return (
                                    <div
                                      key={date.toISOString()}
                                      onMouseEnter={() => setHoveredDay({ date, minutes, count })}
                                      onMouseLeave={() => setHoveredDay(null)}
                                      title={`${format(date, 'EEEE, MMM d, yyyy')}: ${minutes > 0 ? `${minutes} mins (${count} sessions)` : 'No activity logged'}`}
                                      className={`w-3 h-3 rounded-[2px] ${bgClass} transition-all duration-200 hover:ring-2 hover:ring-primary hover:scale-125 cursor-pointer`}
                                    />
                                  );
                                })}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* Single Month Compact Calendar View */
              <div className="w-full max-w-xl mx-auto flex flex-col p-1">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-border/50">
                  <h3 className="text-sm font-bold text-foreground">
                    {MONTHS[selectedMonth as number]} {currentYear} Activity Calendar
                  </h3>
                  {selectedMonthStats && (
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>Active: <strong className="text-foreground">{selectedMonthStats.activeDays}/{selectedMonthStats.daysInMonth}d</strong></span>
                      <span>Total: <strong className="text-emerald-500 font-semibold">{(selectedMonthStats.monthMinutes / 60).toFixed(1)}h</strong></span>
                    </div>
                  )}
                </div>

                {/* 7-column Weekday Headers */}
                <div className="grid grid-cols-7 gap-1 text-center mb-1">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-[11px] font-semibold text-muted-foreground uppercase py-0.5">
                      {day}
                    </div>
                  ))}
                </div>

                {/* 7-column Compact Days Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {/* Empty cells for month start weekday offset */}
                  {Array.from({ length: new Date(currentYear, selectedMonth as number, 1).getDay() }).map((_, padIdx) => (
                    <div key={`pad-${padIdx}`} className="h-7 sm:h-8 rounded-lg bg-muted/10 opacity-20" />
                  ))}

                  {/* Day Cells */}
                  {Array.from({ length: getDaysInMonth(new Date(currentYear, selectedMonth as number, 1)) }, (_, i) => {
                    const dayNum = i + 1;
                    const date = new Date(currentYear, selectedMonth as number, dayNum);
                    const { count, minutes } = getDayActivity(date);
                    const isToday = isSameDay(date, new Date());

                    let bgClass = 'bg-muted/30 border-border/30 text-muted-foreground hover:bg-muted';
                    if (minutes > 0) {
                      if (minutes < 30) bgClass = 'bg-[#0E4429] border-[#006D32] text-emerald-200 font-bold';
                      else if (minutes < 60) bgClass = 'bg-[#006D32] border-[#26A641] text-white font-bold shadow-sm';
                      else if (minutes < 120) bgClass = 'bg-[#26A641] border-[#39D353] text-white font-bold shadow-md';
                      else bgClass = 'bg-[#39D353] border-emerald-400 text-black font-extrabold shadow-lg';
                    }

                    return (
                      <div
                        key={dayNum}
                        onMouseEnter={() => setHoveredDay({ date, minutes, count })}
                        onMouseLeave={() => setHoveredDay(null)}
                        title={`${format(date, 'EEEE, MMM d, yyyy')}: ${minutes > 0 ? `${minutes} mins (${count} sessions)` : 'No activity logged'}`}
                        className={`h-7 sm:h-8 rounded-lg border flex items-center justify-center transition-all duration-200 hover:scale-110 cursor-pointer ${bgClass} ${isToday ? 'ring-2 ring-primary ring-offset-1 ring-offset-background' : ''}`}
                      >
                        <span className="text-xs font-medium">{dayNum}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
                
                {/* Footer Legend & Interactive Hover Feedback */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground pt-4 border-t border-border mt-4">
                  <div className="flex items-center gap-2">
                    {hoveredDay ? (
                      <span className="text-foreground font-medium bg-muted px-3 py-1 rounded-md border border-border">
                        📅 {format(hoveredDay.date, 'MMM d, yyyy')}:{' '}
                        <span className="text-emerald-500 dark:text-emerald-400 font-bold">{hoveredDay.minutes} mins</span> ({hoveredDay.count} {hoveredDay.count === 1 ? 'session' : 'sessions'})
                      </span>
                    ) : (
                      <span>Hover over any day square to inspect duration & study speed</span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-1.5">
                    <span className="mr-1">Less</span>
                    <div className="w-3 h-3 rounded-[2px] bg-muted dark:bg-[#161B22]"></div>
                    <div className="w-3 h-3 rounded-[2px] bg-[#0E4429]"></div>
                    <div className="w-3 h-3 rounded-[2px] bg-[#006D32]"></div>
                    <div className="w-3 h-3 rounded-[2px] bg-[#26A641]"></div>
                    <div className="w-3 h-3 rounded-[2px] bg-[#39D353]"></div>
                    <span className="ml-1">More (2+ hrs)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
