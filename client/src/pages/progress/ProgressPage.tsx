import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Clock, Target, Award } from 'lucide-react';
import { Card, CardContent } from '@/components/ui';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function ProgressPage() {
  const barData = [
    { name: 'Mon', study: 2, dsa: 1 },
    { name: 'Tue', study: 1, dsa: 2 },
    { name: 'Wed', study: 3, dsa: 1 },
    { name: 'Thu', study: 2, dsa: 3 },
    { name: 'Fri', study: 4, dsa: 2 },
    { name: 'Sat', study: 1, dsa: 4 },
    { name: 'Sun', study: 5, dsa: 1 },
  ];

  const pieData = [
    { name: 'DSA', value: 400 },
    { name: 'System Design', value: 300 },
    { name: 'React', value: 300 },
    { name: 'Node.js', value: 200 },
  ];
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 p-6">
      <h1 className="text-3xl font-bold tracking-tight">Progress Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="p-6 flex items-center gap-4"><Clock className="h-8 w-8 text-blue-500" /><div><div className="text-2xl font-bold">124h</div><div className="text-xs text-muted-foreground">Learning Hours</div></div></CardContent></Card>
        <Card><CardContent className="p-6 flex items-center gap-4"><Target className="h-8 w-8 text-green-500" /><div><div className="text-2xl font-bold">45</div><div className="text-xs text-muted-foreground">Topics Completed</div></div></CardContent></Card>
        <Card><CardContent className="p-6 flex items-center gap-4"><Award className="h-8 w-8 text-purple-500" /><div><div className="text-2xl font-bold">68%</div><div className="text-xs text-muted-foreground">Goal Completion</div></div></CardContent></Card>
        <Card><CardContent className="p-6 flex items-center gap-4"><Flame className="h-8 w-8 text-orange-500" /><div><div className="text-2xl font-bold">12 Days</div><div className="text-xs text-muted-foreground">Current Streak</div></div></CardContent></Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="flex flex-col h-[400px]">
          <div className="p-6 pb-2 font-bold text-lg">Weekly Activity</div>
          <div className="flex-1 min-h-0 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}h`} />
                <Tooltip cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }} />
                <Bar dataKey="study" stackId="a" fill="#8884d8" radius={[0, 0, 4, 4]} />
                <Bar dataKey="dsa" stackId="a" fill="#82ca9d" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        
        <Card className="flex flex-col h-[400px]">
          <div className="p-6 pb-2 font-bold text-lg">Time Distribution</div>
          <div className="flex-1 min-h-0 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-6 font-bold text-lg">Technology Progress</div>
        <CardContent className="space-y-4">
          {['React', 'TypeScript', 'Node.js', 'System Design'].map((tech, i) => (
            <div key={tech} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{tech}</span>
                <span className="text-muted-foreground">{80 - i * 15}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${80 - i * 15}%` }} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </motion.div>
  );
}