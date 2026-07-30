import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, Edit2, Trash2 } from 'lucide-react';
import { Button, Input, Badge } from '@/components/ui';
import TodoFormModal from './TodoFormModal';

export default function TodosPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTodo, setNewTodo] = useState('');

  const todos = [
    { id: '1', title: 'Complete React context module', priority: 'high', tech: 'React', deadline: 'Today', done: false },
    { id: '2', title: 'Solve 2 DP problems', priority: 'medium', tech: 'DSA', deadline: 'Tomorrow', done: false },
    { id: '3', title: 'Review MongoDB indexes', priority: 'low', tech: 'Database', deadline: 'Next Week', done: true },
  ];

  const handleAdd = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTodo.trim()) {
      // logic here
      setNewTodo('');
    }
  };

  const getPriorityColor = (p: string) => {
    if (p === 'high') return 'bg-red-500';
    if (p === 'medium') return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-6 p-6">
      <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>

      <div className="relative">
        <Plus className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input 
          className="pl-10 h-14 text-lg bg-card border-2 shadow-sm rounded-xl" 
          placeholder="Add a new task... (Press Enter)" 
          value={newTodo}
          onChange={e => setNewTodo(e.target.value)}
          onKeyDown={handleAdd}
        />
      </div>

      <div className="space-y-2">
        {todos.filter(t => !t.done).map(todo => (
          <div key={todo.id} className="group flex items-center justify-between rounded-lg border bg-card p-4 transition-all hover:border-primary/50">
            <div className="flex items-center gap-4 flex-1">
              <button className="h-6 w-6 rounded-full border-2 flex items-center justify-center hover:border-primary text-transparent hover:text-primary transition-colors">
                <Check className="h-4 w-4" />
              </button>
              <div className="flex flex-col">
                <span className="font-medium text-lg">{todo.title}</span>
                <div className="flex gap-2 items-center mt-1">
                  <div className={`h-2 w-2 rounded-full ${getPriorityColor(todo.priority)}`} />
                  <span className="text-xs text-muted-foreground capitalize">{todo.priority} Priority</span>
                  <Badge variant="outline" className="text-[10px]">{todo.tech}</Badge>
                  <span className="text-xs text-red-500 font-medium">{todo.deadline}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(true)}><Edit2 className="h-4 w-4" /></Button>
              <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-6">
        <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase">Completed</h3>
        <div className="space-y-2 opacity-60">
          {todos.filter(t => t.done).map(todo => (
            <div key={todo.id} className="flex items-center gap-4 rounded-lg border bg-muted/50 p-4">
              <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                <Check className="h-4 w-4" />
              </div>
              <span className="font-medium text-lg line-through text-muted-foreground">{todo.title}</span>
            </div>
          ))}
        </div>
      </div>

      <TodoFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </motion.div>
  );
}