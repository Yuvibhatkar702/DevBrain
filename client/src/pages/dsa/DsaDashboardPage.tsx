import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Code2, CheckCircle, Database, GitMerge } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, CardContent, Badge, Input } from '@/components/ui';
import DsaProblemFormModal from './DsaProblemFormModal';
import { Link } from 'react-router';

// Mock types
interface Problem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  status: 'Solved' | 'Attempted' | 'Unsolved';
  topic: string;
  platform: string;
}

const mockProblems: Problem[] = [
  { id: '1', title: 'Two Sum', difficulty: 'Easy', status: 'Solved', topic: 'Arrays', platform: 'LeetCode' },
  { id: '2', title: 'LRU Cache', difficulty: 'Medium', status: 'Solved', topic: 'LinkedList', platform: 'LeetCode' },
  { id: '3', title: 'N-Queens', difficulty: 'Hard', status: 'Attempted', topic: 'Backtracking', platform: 'LeetCode' },
];

export default function DsaDashboardPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const { data: problems = mockProblems } = useQuery({
    queryKey: ['dsa-problems'],
    queryFn: () => Promise.resolve(mockProblems),
  });

  const topics = [
    { name: 'Arrays', icon: <Database className="h-5 w-5" />, solved: 12, total: 50 },
    { name: 'Strings', icon: <Code2 className="h-5 w-5" />, solved: 8, total: 30 },
    { name: 'LinkedList', icon: <GitMerge className="h-5 w-5" />, solved: 5, total: 20 },
  ];

  const filteredProblems = problems.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">DSA Dashboard</h1>
        <Button onClick={() => setIsModalOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add Problem</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="p-6 text-center"><div className="text-3xl font-bold">120</div><div className="text-muted-foreground">Total Problems</div></CardContent></Card>
        <Card><CardContent className="p-6 text-center text-green-500"><div className="text-3xl font-bold">45</div><div>Easy</div></CardContent></Card>
        <Card><CardContent className="p-6 text-center text-yellow-500"><div className="text-3xl font-bold">50</div><div>Medium</div></CardContent></Card>
        <Card><CardContent className="p-6 text-center text-red-500"><div className="text-3xl font-bold">25</div><div>Hard</div></CardContent></Card>
      </div>

      <h2 className="text-2xl font-bold">Topics</h2>
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
        {topics.map(topic => (
          <Card key={topic.name} className="cursor-pointer transition-colors hover:bg-accent/50">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="rounded-lg bg-primary/10 p-3 text-primary">{topic.icon}</div>
              <div>
                <div className="font-semibold">{topic.name}</div>
                <div className="text-sm text-muted-foreground">{topic.solved} / {topic.total} Solved</div>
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
          {filteredProblems.map((problem, i) => (
            <div key={problem.id} className={`flex items-center justify-between p-4 ${i !== filteredProblems.length - 1 ? 'border-b' : ''}`}>
              <div className="flex items-center gap-4">
                {problem.status === 'Solved' ? <CheckCircle className="h-5 w-5 text-green-500" /> : <div className="h-5 w-5 rounded-full border-2" />}
                <Link to={`/dsa/${problem.id}`} className="font-medium hover:underline">{problem.title}</Link>
                <Badge variant={problem.difficulty === 'Easy' ? 'success' : problem.difficulty === 'Medium' ? 'warning' : 'destructive'}>{problem.difficulty}</Badge>
              </div>
              <div className="flex gap-2 text-sm text-muted-foreground">
                <Badge variant="outline">{problem.platform}</Badge>
                <Badge variant="secondary">{problem.topic}</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>

      <DsaProblemFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </motion.div>
  );
}