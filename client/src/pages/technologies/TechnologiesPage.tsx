import React from 'react';
import {
  Folder, Database, Code2, Cpu, Server, Network, BookOpen, Brain,
  Plus, Trash2, CheckCircle2, ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import toast from 'react-hot-toast';

// ---- Icon map ----
const iconMap: Record<string, React.ReactNode> = {
  database: <Database className="h-5 w-5 text-white" />,
  react: <Code2 className="h-5 w-5 text-white" />,
  node: <Server className="h-5 w-5 text-white" />,
  algo: <Cpu className="h-5 w-5 text-white" />,
  network: <Network className="h-5 w-5 text-white" />,
  book: <BookOpen className="h-5 w-5 text-white" />,
  brain: <Brain className="h-5 w-5 text-white" />,
  code: <Code2 className="h-5 w-5 text-white" />,
  server: <Server className="h-5 w-5 text-white" />,
};

const getIcon = (type: string) => iconMap[type?.toLowerCase()] ?? <Folder className="h-5 w-5 text-white" />;

// ---- Color palette for subjects ----
const SUBJECT_COLORS = [
  '#6366f1', '#8b5cf6', '#06b6d4', '#10b981',
  '#f59e0b', '#ef4444', '#ec4899', '#14b8a6',
];

export default function TechnologiesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: subjects = [], isLoading } = useQuery({
    queryKey: ['technologies'],
    queryFn: async () => {
      const res = await api.get('/technologies');
      return res.data;
    }
  });

  const createTechnologyMutation = useMutation({
    mutationFn: async (newTech: { name: string; color: string; icon: string }) => {
      const res = await api.post('/technologies', newTech);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Subject created! 🎉');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to create subject'),
  });

  const deleteTechnologyMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/technologies/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Subject deleted');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to delete subject'),
  });

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-12 rounded-xl" style={{ background: 'var(--muted)', width: '30%' }} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-44 rounded-2xl" style={{ background: 'var(--muted)' }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex-1 overflow-y-auto custom-scrollbar"
      style={{ background: 'var(--background)' }}
    >
      <div className="max-w-7xl mx-auto p-5 sm:p-7 lg:p-8 space-y-8 pb-16">
        {/* ===== SUBJECTS GRID ===== */}
        <div className="animate-fade-in-up">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2
                className="text-lg font-bold"
                style={{ color: 'var(--foreground)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                All Subjects
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                {subjects.length} active {subjects.length === 1 ? 'subject' : 'subjects'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {subjects.map((s: any, i: number) => {
              const total = s.totalTopics || 0;
              const done = s.completedTopics || 0;
              const progress = total > 0 ? Math.round((done / total) * 100) : 0;
              const subjectColor = s.accentColor || SUBJECT_COLORS[i % SUBJECT_COLORS.length];
              const radius = 22;
              const circumference = 2 * Math.PI * radius;
              const offset = circumference - (progress / 100) * circumference;

              return (
                <div
                  key={s._id}
                  className="subject-card group"
                  style={{ '--subject-color': subjectColor } as React.CSSProperties}
                  onClick={() => navigate(`/subjects/${s._id}`)}
                >
                  {/* Delete button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete "${s.name}"? This cannot be undone.`)) {
                        deleteTechnologyMutation.mutate(s._id);
                      }
                    }}
                    className="hidden md:block absolute top-3 right-3 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all z-10"
                    style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>

                  <div className="flex items-start justify-between mb-4">
                    {/* Icon */}
                    <div
                      className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0 shadow-lg transition-transform group-hover:scale-110 duration-300"
                      style={{ background: subjectColor }}
                    >
                      {getIcon(s.icon)}
                    </div>

                    {/* Progress ring */}
                    <svg width="56" height="56" className="shrink-0 -mr-1 -mt-1">
                      <circle
                        cx="28" cy="28" r={radius}
                        fill="none"
                        stroke="var(--muted)"
                        strokeWidth="4"
                      />
                      <circle
                        cx="28" cy="28" r={radius}
                        fill="none"
                        stroke={subjectColor}
                        strokeWidth="4"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        className="progress-ring transition-all duration-700"
                        style={{ opacity: progress === 0 ? 0.2 : 1 }}
                      />
                      <text
                        x="28" y="28"
                        dominantBaseline="middle"
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="700"
                        fill="var(--foreground)"
                        style={{ fontFamily: 'inherit' }}
                      >
                        {progress}%
                      </text>
                    </svg>
                  </div>

                  <h3
                    className="text-sm font-bold mb-1 leading-tight"
                    style={{ color: 'var(--foreground)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    {s.name}
                  </h3>
                  <p className="text-xs line-clamp-2 mb-4" style={{ color: 'var(--muted-foreground)' }}>
                    {s.description || 'Click to start studying this subject.'}
                  </p>

                  {/* Progress bar */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-medium" style={{ color: 'var(--muted-foreground)' }}>
                        {done}/{total} topics
                      </span>
                      {progress === 100 && (
                        <span className="flex items-center gap-1 text-[10px] font-bold" style={{ color: '#10b981' }}>
                          <CheckCircle2 className="h-3 w-3" /> Complete
                        </span>
                      )}
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--muted)' }}>
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${progress}%`, background: progress === 100 ? '#10b981' : subjectColor }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Add Subject Card */}
            <div
              className="relative rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all min-h-[180px] group"
              style={{ borderColor: 'var(--border)' }}
              onClick={() => {
                const name = prompt('Name your new subject:');
                if (name?.trim()) {
                  const color = SUBJECT_COLORS[subjects.length % SUBJECT_COLORS.length];
                  createTechnologyMutation.mutate({ name: name.trim(), color, icon: 'code' });
                }
              }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--primary)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
            >
              <div
                className="h-12 w-12 rounded-2xl flex items-center justify-center mb-3 transition-all group-hover:scale-110"
                style={{ background: 'rgba(99,102,241,0.08)' }}
              >
                <Plus className="h-6 w-6" style={{ color: 'var(--primary)' }} />
              </div>
              <p className="text-sm font-semibold" style={{ color: 'var(--muted-foreground)' }}>
                Add Subject
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)', opacity: 0.6 }}>
                Click to create
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
