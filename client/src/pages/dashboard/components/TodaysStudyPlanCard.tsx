import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, isBefore, startOfDay, parseISO, addDays } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Plus,
  Pencil,
  Trash2,
  Sparkles,
  CalendarClock,
  ArrowUpRight,
  ListTodo,
  X,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '@/lib/api';

interface TodoItem {
  _id: string;
  title: string;
  priority: 'low' | 'medium' | 'high';
  isCompleted: boolean;
  scheduledDate?: string;
  completedAt?: string;
  updatedAt?: string;
  technology?: { _id: string; name: string } | string;
  topic?: { _id: string; title: string; module?: string } | string;
}

interface SuggestedTask {
  title: string;
  priority: 'low' | 'medium' | 'high';
  technology?: string;
  subjectName?: string;
}

interface TodaysStudyPlanCardProps {
  subjects: any[];
}

export function TodaysStudyPlanCard({ subjects }: TodaysStudyPlanCardProps) {
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [selectedTechId, setSelectedTechId] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPriority, setEditPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [aiSuggestions, setAiSuggestions] = useState<SuggestedTask[]>([]);

  const [dayTick, setDayTick] = useState(() => startOfDay(new Date()).getTime());

  useEffect(() => {
    const nextMidnight = addDays(new Date(dayTick), 1).getTime();
    const delay = Math.max(1000, nextMidnight - Date.now() + 250);
    const timer = window.setTimeout(() => {
      setDayTick(startOfDay(new Date()).getTime());
    }, delay);
    return () => window.clearTimeout(timer);
  }, [dayTick]);

  const today = useMemo(() => new Date(dayTick), [dayTick]);
  const todayStart = useMemo(() => startOfDay(today), [today]);

  const { data: todos = [], isLoading, isError, refetch } = useQuery<TodoItem[]>({
    queryKey: ['todos'],
    queryFn: async () => {
      const res: any = await api.get('/todos');
      return res.data || [];
    },
  });

  const { todayTodos, pastIncompleteCount } = useMemo(() => {
    const tomorrowStart = addDays(todayStart, 1);
    const activeToday: TodoItem[] = [];
    let pastCount = 0;

    for (const item of todos) {
      const sched = item.scheduledDate ? parseISO(item.scheduledDate) : todayStart;
      if (item.isCompleted) {
        // Keep tasks completed today visible until 12:00 AM midnight; hide previous days' completed tasks
        const completedDate = item.completedAt
          ? parseISO(item.completedAt)
          : item.updatedAt
            ? parseISO(item.updatedAt)
            : sched;
        if (!isBefore(completedDate, todayStart) && isBefore(completedDate, tomorrowStart)) {
          activeToday.push(item);
        }
      } else if (isBefore(sched, todayStart)) {
        pastCount++;
      } else if (isBefore(sched, tomorrowStart)) {
        activeToday.push(item);
      }
    }

    return { todayTodos: activeToday, pastIncompleteCount: pastCount };
  }, [todos, todayStart]);

  const completedCount = todayTodos.filter((t) => t.isCompleted).length;
  const totalCount = todayTodos.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const createMutation = useMutation({
    mutationFn: async () => {
      const res: any = await api.post('/todos', {
        title: title.trim(),
        priority,
        technology: selectedTechId || undefined,
        scheduledDate: new Date().toISOString(),
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      setTitle('');
      setPriority('medium');
      setSelectedTechId('');
      setIsAdding(false);
      toast.success('Task added to today’s plan');
    },
    onError: (err: any) => toast.error(err.message || 'Could not add task'),
  });

  const toggleMutation = useMutation({
    mutationFn: async (id: string) => api.patch(`/todos/${id}/toggle`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
    onError: (err: any) => toast.error(err.message || 'Failed to update task'),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) =>
      api.patch(`/todos/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      setEditingId(null);
      toast.success('Task updated');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update task'),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/todos/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      toast.success('Task removed');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to delete task'),
  });

  const planWithDeviMutation = useMutation({
    mutationFn: async () => {
      const res: any = await api.post('/ai/study-plan', {
        subjects: subjects.slice(0,12).map(s=>({name:s.name,progress:s.progress})),
        existing: todos.slice(0,20).map(t=>t.title),
      });
      return (res.data?.tasks || []) as SuggestedTask[];
    },
    onSuccess: (tasks) => {
      if (tasks.length === 0) {
        toast('No new study tasks suggested right now.');
        return;
      }
      setAiSuggestions(tasks);
    },
    onError: (err: any) => toast.error(err.message || 'Could not generate study plan'),
  });

  const addSuggestedTask = async (suggestion: SuggestedTask, idx: number) => {
    try {
      await api.post('/todos', {
        title: suggestion.title,
        priority: suggestion.priority,
        technology: suggestion.technology || undefined,
        scheduledDate: new Date().toISOString(),
      });
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      setAiSuggestions((prev) => prev.filter((_, i) => i !== idx));
      toast.success('Added to today’s plan');
    } catch (err: any) {
      toast.error(err.message || 'Could not add task');
    }
  };

  const addAllSuggestions = async () => {
    const batch = [...aiSuggestions];
    if (batch.length === 0) return;
    try {
      await Promise.all(
        batch.map((s) =>
          api.post('/todos', {
            title: s.title,
            priority: s.priority,
            technology: s.technology || undefined,
            scheduledDate: new Date().toISOString(),
          })
        )
      );
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      setAiSuggestions([]);
      toast.success(`Added ${batch.length} tasks to today’s plan`);
    } catch (err: any) {
      toast.error(err.message || 'Could not add all tasks');
    }
  };

  const carryForwardMutation = useMutation({
    mutationFn: async () => api.post('/todos/carry-forward'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      toast.success('Incomplete tasks carried forward to today');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to carry forward tasks'),
  });

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createMutation.mutate();
  };

  const priorityDot = (p: string) => {
    if (p === 'high') return 'bg-rose-500';
    if (p === 'medium') return 'bg-amber-500';
    return 'bg-slate-400';
  };

  return (
    <section
      aria-labelledby="todays-study-plan-heading"
      className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-5"
    >
      {/* Header */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 id="todays-study-plan-heading" className="text-lg sm:text-xl font-bold text-card-foreground">
                Today&apos;s Study Plan
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground text-[11px] font-semibold">
                {completedCount}/{totalCount}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {format(today, 'EEEE, MMMM d')}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => planWithDeviMutation.mutate()}
              disabled={planWithDeviMutation.isPending}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:opacity-50"
              title="Generate today's study suggestions with DEVI AI"
            >
              {planWithDeviMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-500" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              )}
              <span>{planWithDeviMutation.isPending ? 'Planning...' : 'Plan with DEVI AI'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAdding((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-primary text-primary-foreground hover:opacity-90 text-xs font-semibold transition-opacity cursor-pointer"
            >
              {isAdding ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              <span>{isAdding ? 'Close' : 'Add Task'}</span>
            </button>
          </div>
        </div>

        {/* Minimal Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* DEVI AI Suggested Tasks */}
        {aiSuggestions.length > 0 && (
          <div className="rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-semibold text-foreground">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>DEVI AI Suggestions</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={addAllSuggestions}
                  className="font-semibold text-primary hover:underline cursor-pointer"
                >
                  Add All
                </button>
                <button
                  type="button"
                  onClick={() => setAiSuggestions([])}
                  className="p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label="Dismiss suggestions"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              {aiSuggestions.map((s, idx) => (
                <div
                  key={`${s.title}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-background/80 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{s.title}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {s.subjectName ? `${s.subjectName} · ` : ''}{s.priority} priority
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addSuggestedTask(s, idx)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground hover:opacity-90 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Carry Forward Banner for Past Incomplete Tasks */}
        {pastIncompleteCount > 0 && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-foreground font-medium">
              {pastIncompleteCount} incomplete {pastIncompleteCount === 1 ? 'task' : 'tasks'} from earlier days
            </span>
            <button
              type="button"
              onClick={() => carryForwardMutation.mutate()}
              disabled={carryForwardMutation.isPending}
              className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Carry forward to today
            </button>
          </div>
        )}

        {/* Inline Add Task Form */}
        {isAdding && (
          <form onSubmit={handleSubmitNew} className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-3">
            <input
              type="text"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What do you want to study or finish today?"
              className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  aria-label="Task priority"
                  className="h-8 px-2.5 rounded-lg border border-border bg-background text-xs text-foreground"
                >
                  <option value="low">Low priority</option>
                  <option value="medium">Medium priority</option>
                  <option value="high">High priority</option>
                </select>

                <select
                  value={selectedTechId}
                  onChange={(e) => setSelectedTechId(e.target.value)}
                  aria-label="Link subject"
                  className="h-8 px-2.5 rounded-lg border border-border bg-background text-xs text-foreground max-w-[180px]"
                >
                  <option value="">No subject linked</option>
                  {subjects.map((s: any) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={!title.trim() || createMutation.isPending}
                className="px-4 py-1.5 rounded-lg bg-foreground text-background text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {createMutation.isPending ? 'Adding...' : 'Save Task'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Task List */}
      <div className="space-y-2">
        {isLoading ? (
          <div className="space-y-2.5 py-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-6 text-center space-y-2">
            <p className="text-xs text-red-600 dark:text-red-400">Could not load your study plan.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="text-xs font-semibold underline text-foreground cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : todayTodos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-10 px-4 text-center space-y-2.5">
            <ListTodo className="h-7 w-7 mx-auto text-muted-foreground/50" />
            <div className="text-sm font-medium text-foreground">No tasks planned for today</div>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              Add 2–3 clear study goals to keep your session focused.
            </p>
            {!isAdding && (
              <button
                type="button"
                onClick={() => setIsAdding(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add First Task
              </button>
            )}
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {todayTodos.map((todo) => {
              const techObj = typeof todo.technology === 'object' ? todo.technology : null;
              const topicObj = typeof todo.topic === 'object' ? todo.topic : null;
              const topicLink =
                topicObj && techObj
                  ? `/subjects/${techObj._id}?topic=${topicObj._id}`
                  : techObj
                    ? `/subjects/${techObj._id}`
                    : null;

              if (editingId === todo._id) {
                return (
                  <div
                    key={todo._id}
                    className="rounded-xl border border-border bg-muted/30 p-3 flex flex-wrap items-center gap-2"
                  >
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="flex-1 min-w-[180px] h-8 px-2.5 rounded-lg border border-border bg-background text-sm text-foreground"
                      autoFocus
                    />
                    <select
                      value={editPriority}
                      onChange={(e) => setEditPriority(e.target.value as any)}
                      className="h-8 px-2 rounded-lg border border-border bg-background text-xs text-foreground"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        updateMutation.mutate({
                          id: todo._id,
                          payload: { title: editTitle.trim(), priority: editPriority },
                        })
                      }
                      disabled={!editTitle.trim() || updateMutation.isPending}
                      className="px-3 py-1 rounded-lg bg-foreground text-background text-xs font-semibold cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-2 py-1 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                );
              }

              return (
                <motion.div
                  key={todo._id}
                  layout
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.16 }}
                  className={`group flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${todo.isCompleted
                    ? 'border-border/60 bg-muted/30'
                    : 'border-border bg-background hover:border-foreground/25'
                    }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => toggleMutation.mutate(todo._id)}
                      aria-label={todo.isCompleted ? `Mark "${todo.title}" incomplete` : `Mark "${todo.title}" complete`}
                      className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-all cursor-pointer ${todo.isCompleted
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-muted-foreground/40 hover:border-foreground'
                        }`}
                    >
                      {todo.isCompleted && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${priorityDot(todo.priority)}`} />
                        <span
                          className={`text-sm truncate ${todo.isCompleted ? 'line-through text-muted-foreground' : 'text-foreground font-medium'
                            }`}
                        >
                          {todo.title}
                        </span>
                      </div>
                      {(techObj || topicObj) && (
                        <div className="flex items-center gap-2 mt-0.5 pl-3.5">
                          {techObj && (
                            <span className="text-[11px] text-muted-foreground">{techObj.name}</span>
                          )}
                          {topicLink && (
                            <Link
                              to={topicLink}
                              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary hover:underline"
                            >
                              {topicObj ? topicObj.title : 'Open subject'}
                              <ArrowUpRight className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                    {!todo.isCompleted && (
                      <button
                        type="button"
                        onClick={() =>
                          updateMutation.mutate({
                            id: todo._id,
                            payload: { scheduledDate: addDays(todayStart, 1).toISOString() },
                          })
                        }
                        title="Reschedule to tomorrow"
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                      >
                        <CalendarClock className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(todo._id);
                        setEditTitle(todo.title);
                        setEditPriority(todo.priority);
                      }}
                      title="Edit task"
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMutation.mutate(todo._id)}
                      title="Remove task"
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
