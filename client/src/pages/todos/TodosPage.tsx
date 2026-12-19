import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, Edit2, Trash2 } from 'lucide-react';
import { addDays, isBefore, parseISO, startOfDay, subDays } from 'date-fns';
import { Button, Input, Badge } from '@/components/ui';
import TodoFormModal from './TodoFormModal';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { SEO } from '@/components/SEO';

export type Task = {
  _id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  isCompleted: boolean;
  scheduledDate?: string;
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  technology?: { _id: string; name: string };
  deadline?: string;
};

export default function TodosPage() {
  const [editing, setEditing] = useState<Task | null>(null);
  const [newTodo, setNewTodo] = useState('');

  const queries = useQueryClient();
  const { data: todos = [], isError } = useQuery<Task[]>({
    queryKey: ['todos'],
    queryFn: async () => (await api.get('/todos')).data,
  });
  const refresh = () => queries.invalidateQueries({ queryKey: ['todos'] });
  const create = useMutation({
    mutationFn: (title: string) => api.post('/todos', { title }),
    onSuccess: (_, title) => {
      setNewTodo((text) => (text.trim() === title ? '' : text));
      void refresh();
    },
    onError: () => toast.error('Could not save the task.'),
  });
  async function changeTask(id: string, action: 'toggle' | 'delete') {
    try {
      if (action === 'toggle') await api.patch('/todos/' + id + '/toggle');
      else await api.delete('/todos/' + id);
      await refresh();
    } catch {
      toast.error('Could not update the task.');
    }
  }
  const handleAdd = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTodo.trim() && !create.isPending) create.mutate(newTodo.trim());
  };

  const { pendingTasks, todayCompletedTasks } = useMemo(() => {
    const now = new Date();
    const todayStart = startOfDay(now);
    const yesterdayStart = startOfDay(subDays(now, 1));
    const tomorrowStart = addDays(todayStart, 1);

    const pending: Array<Task & { dayLabel: 'Yesterday' | 'Today' }> = [];
    const completedToday: Task[] = [];

    for (const task of todos) {
      const refRaw = task.scheduledDate || task.createdAt;
      const refDate = refRaw ? parseISO(refRaw) : todayStart;

      if (!task.isCompleted) {
        // Show only 1 day previous (yesterday) and current day (today) uncompleted tasks
        if (!isBefore(refDate, yesterdayStart) && isBefore(refDate, tomorrowStart)) {
          const dayLabel = isBefore(refDate, todayStart) ? 'Yesterday' : 'Today';
          pending.push({ ...task, dayLabel });
        }
      } else {
        const compRaw = task.completedAt || task.updatedAt || task.scheduledDate || task.createdAt;
        const compDate = compRaw ? parseISO(compRaw) : todayStart;
        if (!isBefore(compDate, todayStart) && isBefore(compDate, tomorrowStart)) {
          completedToday.push(task);
        }
      }
    }

    return { pendingTasks: pending, todayCompletedTasks: completedToday };
  }, [todos]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="desk-page max-w-5xl mx-auto space-y-4 p-5"
    >
      <SEO title="Tasks & Todos" description="Track your coding tasks, study plans, and development goals." />
      <div className="desk-heading flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Showing uncompleted tasks from yesterday and today
          </p>
        </div>
      </div>

      <div className="relative">
        <Plus className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9 h-10 text-sm bg-card border shadow-2xs rounded-xl"
          placeholder="Add a new task... (Press Enter)"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          onKeyDown={handleAdd}
        />
      </div>

      {isError && <p role="alert" className="text-sm text-destructive">Could not load your tasks.</p>}

      <div className="space-y-2">
        {pendingTasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card/40 px-4 py-8 text-center text-xs text-muted-foreground">
            No pending tasks from yesterday or today.
          </div>
        ) : (
          pendingTasks.map((todo) => (
            <div
              key={todo._id}
              className="group flex items-center justify-between rounded-xl border bg-card px-3.5 py-2.5 transition-all hover:border-primary/50"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <button
                  aria-label="Complete task"
                  onClick={() => changeTask(todo._id, 'toggle')}
                  className="h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 hover:border-primary text-transparent hover:text-primary transition-colors cursor-pointer"
                >
                  <Check className="h-3 w-3" />
                </button>
                <div className="flex flex-col min-w-0">
                  <span className="font-medium text-sm text-foreground truncate">{todo.title}</span>
                  <div className="flex flex-wrap gap-2 items-center mt-0.5">
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                      {todo.dayLabel}
                    </Badge>
                    {todo.technology?.name && (
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        {todo.technology.name}
                      </Badge>
                    )}
                    {todo.deadline && (
                      <span className="text-[11px] text-red-500 font-medium">{todo.deadline}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setEditing(todo)}>
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  aria-label="Delete task"
                  onClick={() => changeTask(todo._id, 'delete')}
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-red-500 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {todayCompletedTasks.length > 0 && (
        <div className="pt-3">
          <h3 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
            Completed Today
          </h3>
          <div className="space-y-1.5 opacity-65">
            {todayCompletedTasks.map((todo) => (
              <div key={todo._id} className="flex items-center gap-3 rounded-xl border bg-muted/50 px-3.5 py-2">
                <button
                  type="button"
                  aria-label="Mark incomplete"
                  onClick={() => changeTask(todo._id, 'toggle')}
                  className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0 cursor-pointer"
                >
                  <Check className="h-3 w-3" />
                </button>
                <span className="font-medium text-sm line-through text-muted-foreground truncate">
                  {todo.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {editing && <TodoFormModal task={editing} onSaved={refresh} onClose={() => setEditing(null)} />}
    </motion.div>
  );
}