import { Folder, Database, Code2, Cpu, Server, Plus, Sparkles, BookOpen, Activity, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { format, subDays, isSameDay, parseISO } from 'date-fns';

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

  const moveSubject = async (index: number, direction: 'up' | 'down', e: React.MouseEvent) => {
    e.stopPropagation();
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= subjects.length) return;
    
    const curr = subjects[index];
    const target = subjects[targetIndex];
    
    try {
      await Promise.all([
        api.patch(`/technologies/${curr._id}`, { order: targetIndex }),
        api.patch(`/technologies/${target._id}`, { order: index })
      ]);
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Subjects reordered');
    } catch(err) {
      toast.error('Failed to reorder subjects');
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

  const subjects = response || [];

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
    <div className="relative min-h-screen w-full overflow-y-auto custom-scrollbar bg-[#0A0A0A]">
      {/* Very subtle top gradient line for elegance */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50" />
      
      <div className="relative z-10 space-y-16 max-w-6xl mx-auto pb-24 p-8 sm:p-12 lg:p-16">
        
        {/* Elegant Minimal Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 border-b border-white/5 pb-10">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white mb-4">
              Overview
            </h1>
            <p className="text-[#A1A1AA] text-base max-w-xl font-normal leading-relaxed">
              Your personal syllabus tracker. Manage your progress, review notes, and stay consistent with your learning goals.
            </p>
          </div>
          
          {/* Refined Stats */}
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

        {/* Subjects Grid */}
        <div>
          <div className="flex items-center justify-between mb-8 animate-in fade-in duration-1000 delay-200">
            <h2 className="text-sm font-medium text-[#A1A1AA] uppercase tracking-widest">Active Subjects</h2>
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
                  onClick={() => openSubject(s._id)}
                  className="group relative rounded-xl bg-[#121212] border border-[#27272A] hover:border-[#52525B] transition-all duration-300 cursor-pointer overflow-hidden animate-in fade-in slide-in-from-bottom-4"
                  style={{ animationDelay: `${300 + i * 100}ms`, animationFillMode: 'backwards' }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  {/* Reorder and Delete Actions */}
                  <div className="absolute top-3 right-3 flex items-center gap-1 z-10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200">
                    {i > 0 && (
                      <button
                        onClick={(e) => moveSubject(i, 'up', e)}
                        className="p-1 rounded-md bg-[#18181B] hover:bg-[#27272A] text-gray-400 hover:text-white border border-[#27272A]"
                        title="Move Up"
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {i < subjects.length - 1 && (
                      <button
                        onClick={(e) => moveSubject(i, 'down', e)}
                        className="p-1 rounded-md bg-[#18181B] hover:bg-[#27272A] text-gray-400 hover:text-white border border-[#27272A]"
                        title="Move Down"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                    )}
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

            {/* Add Subject Card */}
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

        {/* Activity Heatmap */}
        <div className="mt-16 animate-in fade-in duration-1000 delay-500">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-sm font-medium text-[#A1A1AA] uppercase tracking-widest">Activity & Consistency</h2>
          </div>
          
          <div className="bg-[#121212] border border-[#27272A] rounded-xl p-8 overflow-hidden">
            <div className="w-full overflow-x-auto custom-scrollbar pb-4">
              <div className="min-w-max flex flex-col">
                <div className="flex gap-[3px] mb-2">
                  {/* Generate 52 weeks (1 year) of grid columns for a more complete look */}
                  {Array.from({ length: 52 }).map((_, weekIndex) => (
                    <div key={weekIndex} className="flex flex-col gap-[3px]">
                      {Array.from({ length: 7 }).map((_, dayIndex) => {
                        const daysAgo = (51 - weekIndex) * 7 + (6 - dayIndex);
                        const date = subDays(new Date(), daysAgo);
                        
                        // Count sessions on this day
                        const sessionsToday = studySessions.filter((s: any) => isSameDay(parseISO(s.date), date)).length;
                        
                        // Determine color intensity based on activity count
                        let bgClass = 'bg-[#161B22]'; // Default dark empty
                        if (sessionsToday === 1) bgClass = 'bg-[#0E4429]';
                        else if (sessionsToday === 2) bgClass = 'bg-[#006D32]';
                        else if (sessionsToday === 3) bgClass = 'bg-[#26A641]';
                        else if (sessionsToday >= 4) bgClass = 'bg-[#39D353]';
                        
                        return (
                          <div 
                            key={dayIndex} 
                            title={`${format(date, 'MMM d, yyyy')}${sessionsToday > 0 ? ` - ${sessionsToday} session(s)` : ' - No activity'}`}
                            className={`w-3 h-3 rounded-[2px] ${bgClass} transition-all hover:ring-1 hover:ring-white/50 cursor-pointer`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
                
                <div className="flex items-center justify-between text-xs text-[#71717A] mt-2">
                  <div className="flex gap-10">
                    <span>Jan</span>
                    <span>Feb</span>
                    <span>Mar</span>
                    <span>Apr</span>
                    <span>May</span>
                    <span>Jun</span>
                    <span>Jul</span>
                    <span>Aug</span>
                    <span>Sep</span>
                    <span>Oct</span>
                    <span>Nov</span>
                    <span>Dec</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="mr-1">Less</span>
                    <div className="w-3 h-3 rounded-[2px] bg-[#161B22]"></div>
                    <div className="w-3 h-3 rounded-[2px] bg-[#0E4429]"></div>
                    <div className="w-3 h-3 rounded-[2px] bg-[#006D32]"></div>
                    <div className="w-3 h-3 rounded-[2px] bg-[#26A641]"></div>
                    <div className="w-3 h-3 rounded-[2px] bg-[#39D353]"></div>
                    <span className="ml-1">More</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
