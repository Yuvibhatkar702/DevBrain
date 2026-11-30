import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, Edit2, Trash2 } from 'lucide-react';
import { Button, Input, Badge } from '@/components/ui';
import TodoFormModal from './TodoFormModal';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { SEO } from '@/components/SEO';

export type Task = { _id: string; title: string; description?: string; priority: 'low'|'medium'|'high'; isCompleted: boolean; technology?: {_id:string; name:string}; deadline?: string };

export default function TodosPage() {
  const [editing, setEditing] = useState<Task | null>(null);
  const [newTodo, setNewTodo] = useState('');

  const queries = useQueryClient();
  const { data: todos = [], isError } = useQuery<Task[]>({
    queryKey: ['todos'], queryFn: async () => (await api.get('/todos')).data,
  });
  const refresh = () => queries.invalidateQueries({ queryKey: ['todos'] });
  const create = useMutation({
    mutationFn: (title:string) => api.post('/todos', {title}),
    onSuccess: (_, title) => { setNewTodo(text => text.trim() === title ? '' : text); void refresh(); },
    onError: () => toast.error('Could not save the task.'),
  });
  async function changeTask(id:string, action:'toggle'|'delete') {
    try {
      if (action === 'toggle') await api.patch('/todos/' + id + '/toggle');
      else await api.delete('/todos/' + id);
      await refresh();
    } catch { toast.error('Could not update the task.'); }
  }
  const handleAdd = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTodo.trim() && !create.isPending) create.mutate(newTodo.trim());
  };

  const getPriorityColor = (p: string) => {
    if (p === 'high') return 'bg-red-500';
    if (p === 'medium') return 'bg-yellow-500';
    return 'bg-foreground';
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="desk-page space-y-6 p-6">
      <SEO title="Tasks & Todos" description="Track your coding tasks, study plans, and development goals." />
      <div className="desk-heading flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
      </div>

      <div className="relative">
        <Plus className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input 
          className="pl-10 h-14 text-lg bg-card border-2 shadow-sm rounded" 
          placeholder="Add a new task... (Press Enter)" 
          value={newTodo}
          onChange={e => setNewTodo(e.target.value)}
          onKeyDown={handleAdd}
        />
      </div>

      {isError && <p role="alert">Could not load your tasks.</p>}
      <div className="space-y-2">
        {todos.filter(t => !t.isCompleted).map(todo => (
          <div key={todo._id} className="group flex items-center justify-between rounded-lg border bg-card p-4 transition-all hover:border-primary/50">
            <div className="flex items-center gap-4 flex-1">
              <button aria-label="Complete task" onClick={() => changeTask(todo._id, 'toggle')} className="h-6 w-6 rounded-full border-2 flex items-center justify-center hover:border-primary text-transparent hover:text-primary transition-colors">
                <Check className="h-4 w-4" />
              </button>
              <div className="flex flex-col">
                <span className="font-medium text-lg">{todo.title}</span>
                <div className="flex gap-2 items-center mt-1">
                  <div className={`h-2 w-2 rounded-full ${getPriorityColor(todo.priority)}`} />
                  <span className="text-xs text-muted-foreground capitalize">{todo.priority} Priority</span>
                  <Badge variant="outline" className="text-[10px]">{todo.technology?.name}</Badge>
                  <span className="text-xs text-red-500 font-medium">{todo.deadline}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="sm" onClick={() => setEditing(todo)}><Edit2 className="h-4 w-4" /></Button>
              <Button aria-label="Delete task" onClick={() => changeTask(todo._id, 'delete')} variant="ghost" size="sm" className="text-red-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-6">
        <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase">Completed</h3>
        <div className="space-y-2 opacity-60">
          {todos.filter(t => t.isCompleted).map(todo => (
            <div key={todo._id} className="flex items-center gap-4 rounded-lg border bg-muted/50 p-4">
              <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                <Check className="h-4 w-4" />
              </div>
              <span className="font-medium text-lg line-through text-muted-foreground">{todo.title}</span>
            </div>
          ))}
        </div>
      </div>

      {editing && <TodoFormModal task={editing} onSaved={refresh} onClose={() => setEditing(null)} />}
    </motion.div>
  );
}