import React, { useState } from 'react';
import { Folder, Database, Code2, Cpu, Server, Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isSameDay, getDay, parseISO } from 'date-fns';

export default function DashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activityMonth, setActivityMonth] = useState<Date>(new Date());
  const [draggedSubjectIdx, setDraggedSubjectIdx] = useState<number | null>(null);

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

  const subjects = response || [];

  const handleDropSubject = async (targetIdx: number) => {
    if (draggedSubjectIdx === null || draggedSubjectIdx === targetIdx) return;
    const newSubjects = [...subjects];
    const [moved] = newSubjects.splice(draggedSubjectIdx, 1);
    newSubjects.splice(targetIdx, 0, moved);

    try {
      await Promise.all(
        newSubjects.map((s: any, idx: number) => 
          api.patch(`/technologies/${s._id}`, { order: idx })
        )
      );
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Subjects reordered');
    } catch(err) {
      toast.error('Failed to reorder subjects');
    } finally {
      setDraggedSubjectIdx(null);
    }
  };

  const createTechnologyMutation = useMutation({
    mutationFn: async (newTech: { name: string, color: string, icon: string }) => {
      const nextOrder = subjects.length;
      const res = await api.post('/technologies', { ...newTech, order: nextOrder });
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

  const totalTopics = subjects.reduce((sum: number, s: any) => sum + (s.totalTopics || 0), 0);
  const completedTopics = subjects.reduce((sum: number, s: any) => sum + (s.completedTopics || 0), 0);

  const monthStart = startOfMonth(activityMonth);
  const monthEnd = endOfMonth(activityMonth);
  const daysInActivityMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDayOfWeek = getDay(monthStart);
  const paddingDays = Array.from({ length: startDayOfWeek }, () => null);
  const monthCells = [...paddingDays, ...daysInActivityMonth];

  const totalSessionsThisMonth = daysInActivityMonth.reduce((acc, date) => {
    return acc + studySessions.filter((s: any) => isSameDay(parseISO(s.date), date)).length;
  }, 0);

  const activeDaysThisMonth = daysInActivityMonth.filter((date) => {
    return studySessions.some((s: any) => isSameDay(parseISO(s.date), date));
  }).length;

  return (
    <div className="relative min-h-screen w-full overflow-y-auto custom-scrollbar bg-[#0A0A0A]">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50" />
      
      <div className="relative z-10 space-y-16 max-w-6xl mx-auto pb-24 p-6 sm:p-12 lg:p-16">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 border-b border-white/5 pb-10">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white mb-4">
              Overview
            </h1>
            <p className="text-[#A1A1AA] text-base max-w-xl font-normal leading-relaxed">
              Your personal syllabus tracker. Manage your progress, review notes, and stay consistent with your learning goals.
            </p>
          </div>
          
          <div className="flex items-center gap-10 animate-in fade-in duration-1000 delay-300">
            <div className="flex flex-col">
              <span className="text-[10px] font-medium text-[#71717A] uppercase tracking-[0.2em] mb-2">Completion</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-medium text-white">{totalTopics > 0 ? Math.round((completedTopics/totalTopics)*100) : 0}%</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-medium text-[#71717A] uppercase tracking-[0.2em] mb-2">Topics</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-medium text-white">{completedTopics}</span>
                <span className="text-sm text-[#71717A]">/ {totalTopics}</span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-8 animate-in fade-in duration-1000 delay-200">
            <h2 className="text-sm font-medium text-[#A1A1AA] uppercase tracking-widest">Active Subjects</h2>
            <span className="text-xs text-[#71717A] hidden sm:inline">Drag & drop subjects to reorder</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 relative">
            {isLoading && <div className="text-white">Loading...</div>}
            {subjects.map((s: any, i: number) => {
              const totalTopics = s.totalTopics || 0;
              const completedTopics = s.completedTopics || 0;
              const progress = s.progress || (totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0);

              return (
                <div 
                  key={s._id}
                  draggable
                  onDragStart={() => setDraggedSubjectIdx(i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropSubject(i)}
                  onClick={() => openSubject(s._id)}
                  className={`group relative rounded-xl bg-[#121212] border transition-all duration-300 cursor-pointer overflow-hidden animate-in fade-in slide-in-from-bottom-4 ${
                    draggedSubjectIdx === i ? 'border-primary opacity-50 scale-95' : 'border-[#27272A] hover:border-[#52525B]'
                  }`}
                  style={{ animationDelay: `${300 + i * 100}ms`, animationFillMode: 'backwards' }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="absolute top-3 right-3 hidden sm:flex items-center gap-1 z-10 opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        if (confirm(`Are you sure you want to delete "${s.name}" and all its contents? This cannot be undone.`)) {
                          try {
                            await deleteTechnologyMutation.mutateAsync(s._id);
                          } catch (err) {}
                        }
                      }}
                      className="p-1.5 rounded-md bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20"
                      title="Delete Subject"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div className={`h-12 w-12 rounded-xl ${s.color || 'bg-indigo-600'} flex items-center justify-center shadow-lg shadow-black/20 group-hover:scale-110 transition-transform duration-500`}>
                        {getIcon(s.icon || 'folder')}
                      </div>
                      <div className="px-3 py-1 rounded-full bg-[#18181B] border border-[#27272A] text-xs font-medium text-[#A1A1AA]">
                        {totalTopics} Topics
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-primary-400 transition-colors">
                      {s.name}
                    </h3>
                    <p className="text-[#A1A1AA] text-sm mb-8 line-clamp-2">
                      {s.description || 'Track your progress and maintain your notes for this subject.'}
                    </p>

                    <div className="mt-auto">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-medium text-[#71717A]">Progress</span>
                        <span className="text-white">{progress}%</span>
                      </div>
                      <div className="h-1 w-full bg-[#27272A] rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-700 ease-out ${progress === 100 ? 'bg-[#10B981]' : 'bg-white'}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <div 
              className="group relative rounded-xl bg-transparent border border-dashed border-[#27272A] hover:border-[#52525B] hover:bg-[#121212] transition-all duration-300 cursor-pointer flex flex-col items-center justify-center min-h-[220px] animate-in fade-in slide-in-from-bottom-4"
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
              <div className="h-10 w-10 rounded-full bg-[#18181B] border border-[#27272A] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform duration-300">
                <Plus className="h-4 w-4 text-[#71717A] group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-sm font-medium text-[#A1A1AA] group-hover:text-white transition-colors">Add Subject</h3>
            </div>
          </div>
        </div>

        <div className="mt-16 animate-in fade-in duration-1000 delay-500">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-sm font-medium text-[#A1A1AA] uppercase tracking-widest">Activity & Consistency</h2>
              <p className="text-xs text-[#71717A] mt-1">Single month view — navigate to review past months</p>
            </div>

            <div className="flex items-center gap-3 bg-[#121212] border border-[#27272A] rounded-xl px-4 py-2">
              <button 
                onClick={() => setActivityMonth(prev => subMonths(prev, 1))}
                className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-[#18181B] transition-colors"
                title="Previous Month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              <span className="text-sm font-semibold text-white min-w-[120px] text-center">
                {format(activityMonth, 'MMMM yyyy')}
              </span>

              <button 
                onClick={() => setActivityMonth(prev => addMonths(prev, 1))}
                className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-[#18181B] transition-colors"
                title="Next Month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          
          <div className="bg-[#121212] border border-[#27272A] rounded-xl p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-b border-[#27272A] pb-6">
              <div className="flex flex-col">
                <span className="text-xs text-[#71717A]">Active Days</span>
                <span className="text-xl font-bold text-white mt-1">{activeDaysThisMonth} / {daysInActivityMonth.length}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-[#71717A]">Total Sessions</span>
                <span className="text-xl font-bold text-emerald-400 mt-1">{totalSessionsThisMonth}</span>
              </div>
              <div className="flex flex-col col-span-2 sm:col-span-1">
                <span className="text-xs text-[#71717A]">Consistency Rate</span>
                <span className="text-xl font-bold text-indigo-400 mt-1">
                  {Math.round((activeDaysThisMonth / daysInActivityMonth.length) * 100)}%
                </span>
              </div>
            </div>

            <div>
              <div className="grid grid-cols-7 gap-2 mb-3 text-center">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(dayName => (
                  <span key={dayName} className="text-xs font-semibold text-[#71717A] uppercase tracking-wider">{dayName}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {monthCells.map((day, idx) => {
                  if (!day) {
                    return <div key={`empty-${idx}`} className="h-10 sm:h-12 rounded-lg bg-transparent" />;
                  }

                  const isToday = isSameDay(day, new Date());
                  const sessionsCount = studySessions.filter((s: any) => isSameDay(parseISO(s.date), day)).length;

                  let intensityClass = 'bg-[#161B22] text-[#71717A] border-[#27272A]';
                  if (sessionsCount === 1) intensityClass = 'bg-[#0E4429] text-emerald-200 border-emerald-800';
                  else if (sessionsCount === 2) intensityClass = 'bg-[#006D32] text-emerald-100 border-emerald-600';
                  else if (sessionsCount >= 3) intensityClass = 'bg-[#26A641] text-white border-emerald-400 shadow-sm shadow-emerald-500/20';

                  return (
                    <div 
                      key={day.toISOString()}
                      title={`${format(day, 'MMM d, yyyy')}: ${sessionsCount} study session(s)`}
                      className={`h-10 sm:h-12 rounded-xl border flex flex-col items-center justify-center transition-all ${intensityClass} ${
                        isToday ? 'ring-2 ring-primary ring-offset-2 ring-offset-[#121212]' : ''
                      }`}
                    >
                      <span className="text-xs sm:text-sm font-semibold">{format(day, 'd')}</span>
                      {sessionsCount > 0 && (
                        <span className="text-[10px] opacity-80 mt-0.5">{sessionsCount}s</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[#71717A] pt-4 border-t border-[#27272A]">
              <span>Viewing progress for {format(activityMonth, 'MMMM yyyy')}</span>
              <div className="flex items-center gap-1.5">
                <span>Less</span>
                <div className="w-3 h-3 rounded-[3px] bg-[#161B22] border border-[#27272A]"></div>
                <div className="w-3 h-3 rounded-[3px] bg-[#0E4429]"></div>
                <div className="w-3 h-3 rounded-[3px] bg-[#006D32]"></div>
                <div className="w-3 h-3 rounded-[3px] bg-[#26A641]"></div>
                <span>More</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
