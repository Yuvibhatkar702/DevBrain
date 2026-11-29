import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, CheckCircle, Database } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, CardContent, Badge, Input } from '@/components/ui';
import DsaProblemFormModal from './DsaProblemFormModal';
import { Link } from 'react-router-dom';
import api from '../../lib/api';

export default function DsaDashboardPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const { data: response, isLoading } = useQuery({
    queryKey: ['dsa-problems'],
    queryFn: async () => {
      const res = await api.get('/dsa');
      return res.data; // Assumes ApiResponse format
    },
  });

  const { data: statsResponse } = useQuery({
    queryKey: ['dsa-stats'],
    queryFn: async () => {
      const res = await api.get('/dsa/stats');
      return res.data;
    },
  });

  const problems = response || [];
  const stats = statsResponse || { total: 0, byDifficulty: { Easy: 0, Medium: 0, Hard: 0 }, byTopic: [] };

  const filteredProblems = problems.filter((p: any) => p.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="desk-page space-y-6 p-6">
      <div className="desk-heading flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">DSA Dashboard</h1>
        <Button onClick={() => setIsModalOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add Problem</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="p-6 text-center"><div className="text-3xl font-bold">{stats.total}</div><div className="text-muted-foreground">Total Problems</div></CardContent></Card>
        <Card><CardContent className="p-6 text-center text-green-500"><div className="text-3xl font-bold">{stats.byDifficulty?.Easy || 0}</div><div>Easy</div></CardContent></Card>
        <Card><CardContent className="p-6 text-center text-yellow-500"><div className="text-3xl font-bold">{stats.byDifficulty?.Medium || 0}</div><div>Medium</div></CardContent></Card>
        <Card><CardContent className="p-6 text-center text-red-500"><div className="text-3xl font-bold">{stats.byDifficulty?.Hard || 0}</div><div>Hard</div></CardContent></Card>
      </div>

      <h2 className="text-2xl font-bold">Topics</h2>
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
        {stats.byTopic?.map((topic: any) => (
          <Card key={topic._id} className="cursor-pointer transition-colors hover:bg-accent/50">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="rounded-lg bg-primary/10 p-3 text-primary"><Database className="h-5 w-5" /></div>
              <div>
                <div className="font-semibold">{topic._id}</div>
                <div className="text-sm text-muted-foreground">{topic.count} Solved</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Recent Problems</h2>
          <Input placeholder="Search problems..." className="max-w-xs" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        
        <div className="rounded-md border">
          {isLoading && <div className="p-4 text-center">Loading problems...</div>}
          {filteredProblems.map((problem: any, i: number) => (
            <div key={problem._id} className={`flex items-center justify-between p-4 ${i !== filteredProblems.length - 1 ? 'border-b' : ''}`}>
              <div className="flex items-center gap-4">
                {problem.status === 'solved' ? <CheckCircle className="h-5 w-5 text-green-500" /> : <div className="h-5 w-5 rounded-full border-2" />}
                <Link to={`/dsa/${problem._id}`} className="font-medium hover:underline">{problem.title}</Link>
                <Badge variant={problem.difficulty === 'easy' ? 'success' : problem.difficulty === 'medium' ? 'warning' : 'destructive'} className="capitalize">{problem.difficulty}</Badge>
              </div>
              <div className="flex gap-2 text-sm text-muted-foreground">
                <Badge variant="outline">{problem.platform}</Badge>
                {problem.topic && <Badge variant="secondary">{problem.topic}</Badge>}
              </div>
            </div>
          ))}
        </div>
      </div>

      <DsaProblemFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </motion.div>
  );
}