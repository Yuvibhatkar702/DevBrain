import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, ExternalLink, Play } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button, Badge, Card, CardContent } from '@/components/ui';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

export default function DsaProblemPage() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState<'statement' | 'solutions' | 'dryrun' | 'notes'>('statement');
  
  const { data: problem, isLoading } = useQuery({
    queryKey: ['dsa-problem', id],
    queryFn: async () => {
      const res = await api.get(`/dsa/${id}`);
      return res.data;
    },
    enabled: !!id
  });

  if (isLoading) return <div className="p-6 text-center">Loading...</div>;
  if (!problem) return <div className="p-6 text-center text-red-500">Problem not found</div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-[calc(100vh-4rem)] flex-col space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/dsa" className="text-muted-foreground hover:text-foreground"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="text-2xl font-bold">{problem.title}</h1>
          <Badge variant="secondary">{problem.platform}</Badge>
          <Badge variant={problem.difficulty === 'easy' ? 'success' : problem.difficulty === 'medium' ? 'warning' : 'destructive'} className="capitalize">{problem.difficulty}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm"><Star className={`h-5 w-5 ${problem.isFavorite ? 'fill-yellow-500 text-yellow-500' : ''}`} /></Button>
          {problem.problemLink && (
            <a href={problem.problemLink} target="_blank" rel="noreferrer"><Button variant="outline" size="sm"><ExternalLink className="mr-2 h-4 w-4" /> View on Platform</Button></a>
          )}
        </div>
      </div>

      <div className="flex border-b">
        {(['statement', 'solutions', 'dryrun', 'notes'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 font-medium capitalize ${activeTab === tab ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto rounded-md border bg-card p-4">
        {activeTab === 'statement' && (
          <div className="prose prose-invert max-w-none">
            {problem.problemStatement ? (
              <div dangerouslySetInnerHTML={{ __html: problem.problemStatement }} />
            ) : (
              <p className="text-muted-foreground">No problem statement provided.</p>
            )}
          </div>
        )}
        
        {activeTab === 'solutions' && (
          <div className="space-y-4">
            <div className="flex justify-between">
              <h3 className="font-semibold">Optimized Hash Map Approach</h3>
              <div className="flex gap-2">
                <Badge variant="outline">O(n) Time</Badge>
                <Badge variant="outline">O(n) Space</Badge>
              </div>
            </div>
            <div className="rounded-md bg-zinc-950 p-4 font-mono text-sm text-zinc-50">
              <pre>{`function twoSum(nums: number[], target: number): number[] {
  const map = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement)!, i];
    }
    map.set(nums[i], i);
  }
  return [];
}`}</pre>
            </div>
          </div>
        )}

        {activeTab === 'dryrun' && (
          <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
            <Play className="mb-2 h-12 w-12 opacity-50" />
            <p>Write your dry run explanation here.</p>
            <Button variant="outline" className="mt-4">Add Dry Run</Button>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="space-y-4">
            <Card><CardContent className="p-4"><p className="font-semibold text-red-400">Mistake:</p><p>Forgot to check if map has complement before adding the current number.</p></CardContent></Card>
          </div>
        )}
      </div>
    </motion.div>
  );
}