import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Code, Database, Monitor, Brain, MessageSquare, Plus } from 'lucide-react';
import { Button, Card, CardContent, Badge, Input } from '@/components/ui';
import InterviewFormModal from './InterviewFormModal';
import { Link } from 'react-router';

export default function InterviewDashboardPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const categories = [
    { name: 'Technical', icon: <Code className="h-6 w-6" />, count: 45, color: 'text-blue-500' },
    { name: 'Behavioral', icon: <Users className="h-6 w-6" />, count: 12, color: 'text-green-500' },
    { name: 'System Design', icon: <Monitor className="h-6 w-6" />, count: 8, color: 'text-purple-500' },
    { name: 'Database', icon: <Database className="h-6 w-6" />, count: 15, color: 'text-yellow-500' },
    { name: 'HR', icon: <MessageSquare className="h-6 w-6" />, count: 10, color: 'text-pink-500' },
    { name: 'Coding', icon: <Brain className="h-6 w-6" />, count: 30, color: 'text-orange-500' },
  ];

  const questions = [
    { id: '1', title: 'Explain closures in JavaScript', category: 'Technical', diff: 'Medium', status: 'Needs Review' },
    { id: '2', title: 'Design a URL shortener', category: 'System Design', diff: 'Hard', status: 'Mastered' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Interview Prep</h1>
        <Button onClick={() => setIsModalOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add Question</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        {categories.map(c => (
          <Card key={c.name} className="cursor-pointer hover:bg-accent/50">
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <div className={`mb-2 ${c.color}`}>{c.icon}</div>
              <div className="font-semibold">{c.name}</div>
              <div className="text-sm text-muted-foreground">{c.count} Qs</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Questions</h2>
        <Input placeholder="Search questions..." className="max-w-xs" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="rounded-md border bg-card">
        {questions.map((q, i) => (
          <div key={q.id} className={`flex items-center justify-between p-4 ${i !== questions.length - 1 ? 'border-b' : ''}`}>
            <div>
              <Link to={`/interview/${q.id}`} className="font-medium hover:underline block">{q.title}</Link>
              <div className="mt-1 flex gap-2">
                <Badge variant="secondary">{q.category}</Badge>
                <Badge variant="outline">{q.diff}</Badge>
              </div>
            </div>
            <Badge variant={q.status === 'Mastered' ? 'success' : 'warning'}>{q.status}</Badge>
          </div>
        ))}
      </div>

      <InterviewFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </motion.div>
  );
}