import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Clock, Target, Award, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export default function ProgressPage() {
  const { data: progressData, isLoading } = useQuery({
    queryKey: ['progress-overview'],
    queryFn: async () => {
      const res = await api.get('/progress/overview');
      return res.data;
    }
  });

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const {
    learningHours = 0,
    topicsCompleted = 0,
    goalCompletion = 0,
    currentStreak = 0,
    weeklyActivity = [],
    timeDistribution = [],
    techProgress = []
  } = progressData || {};

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="desk-page space-y-6 p-6">
      <h1 className="text-3xl font-bold tracking-tight">Progress Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="p-6 flex items-center gap-4"><Clock className="h-8 w-8 text-blue-500" /><div><div className="text-2xl font-bold">{learningHours}h</div><div className="text-xs text-muted-foreground">Learning Hours</div></div></CardContent></Card>
        <Card><CardContent className="p-6 flex items-center gap-4"><Target className="h-8 w-8 text-green-500" /><div><div className="text-2xl font-bold">{topicsCompleted}</div><div className="text-xs text-muted-foreground">Topics Completed</div></div></CardContent></Card>
        <Card><CardContent className="p-6 flex items-center gap-4"><Award className="h-8 w-8 text-purple-500" /><div><div className="text-2xl font-bold">{goalCompletion}%</div><div className="text-xs text-muted-foreground">Goal Completion</div></div></CardContent></Card>
        <Card><CardContent className="p-6 flex items-center gap-4"><Flame className="h-8 w-8 text-orange-500" /><div><div className="text-2xl font-bold">{currentStreak} Days</div><div className="text-xs text-muted-foreground">Current Streak</div></div></CardContent></Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="flex flex-col h-[400px]">
          <div className="p-6 pb-2 font-bold text-lg">Weekly Activity</div>
          <div className="flex-1 min-h-0 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivity}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}h`} />
                <Tooltip cursor={{ fill: 'var(--muted)', opacity: 0.4 }} contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', color: 'var(--foreground)', borderRadius: '12px' }} />
                <Bar dataKey="study" stackId="a" fill="#8884d8" radius={[0, 0, 4, 4]} name="Study" />
                <Bar dataKey="dsa" stackId="a" fill="#82ca9d" radius={[4, 4, 0, 0]} name="DSA" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        
        <Card className="flex flex-col h-[400px]">
          <div className="p-6 pb-2 font-bold text-lg">Time Distribution</div>
          <div className="flex-1 min-h-0 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={timeDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {timeDistribution.map((entry: any, index: number) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', color: 'var(--foreground)', borderRadius: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-6 font-bold text-lg">Technology Progress</div>
        <CardContent className="space-y-4">
          {techProgress.length > 0 ? (
            techProgress.map((tech: any, i: number) => (
              <div key={tech.name} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{tech.name}</span>
                  <span className="text-muted-foreground">{tech.progress}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${tech.progress}%` }} />
                </div>
              </div>
            ))
          ) : (
            <div className="text-sm text-muted-foreground py-4 text-center">No technologies tracked yet. Create a subject to see progress!</div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}