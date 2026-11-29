import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Shield, Code, BookOpen, Brain, Flame } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Card, CardContent, Input } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');

  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user?.name]);

  const { data: progressData } = useQuery({
    queryKey: ['progress-overview'],
    queryFn: async () => ((await api.get('/progress/overview')) as any).data,
  });

  const { data: dsaStats } = useQuery({
    queryKey: ['dsa-stats'],
    queryFn: async () => ((await api.get('/dsa/stats')) as any).data,
  });

  const updateMutation = useMutation({
    mutationFn: async (newName: string) => {
      const res: any = await api.patch('/auth/profile', { name: newName });
      return res.data;
    },
    onSuccess: (updatedUser) => {
      setUser?.(updatedUser);
      setIsEditing(false);
      toast.success('Profile updated!');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update profile'),
  });

  const initials = (user?.name || 'YS')
    .split(' ')
    .map((p: string) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
    : 'Recently';

  const stats = [
    { label: 'Learning Hours', value: `${progressData?.learningHours ?? 0}h`, icon: <Code className="h-5 w-5 text-blue-500" /> },
    { label: 'Topics Done', value: `${progressData?.topicsCompleted ?? 0}`, icon: <BookOpen className="h-5 w-5 text-green-500" /> },
    { label: 'DSA Problems', value: `${dsaStats?.total ?? 0}`, icon: <Brain className="h-5 w-5 text-purple-500" /> },
    { label: 'Current Streak', value: `${progressData?.currentStreak ?? user?.streak?.current ?? 0}d`, icon: <Flame className="h-5 w-5 text-orange-500" /> },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="desk-page max-w-4xl mx-auto space-y-8 p-6">
      <Card className="overflow-hidden border shadow-sm relative">
        <div className="h-28 bg-muted/60 absolute top-0 left-0 w-full" />
        <CardContent className="p-8 pt-16 relative z-10 flex flex-col md:flex-row gap-6 items-start md:items-end">
          <div className="h-28 w-28 rounded-full border-4 border-background bg-foreground text-background flex items-center justify-center text-3xl font-bold shadow-md shrink-0">
            {initials}
          </div>

          <div className="flex-1 space-y-1.5">
            {isEditing ? (
              <Input className="text-xl font-bold max-w-sm" value={name} onChange={e => setName(e.target.value)} />
            ) : (
              <h1 className="text-3xl font-bold font-serif">{user?.name || 'Student'}</h1>
            )}
            <div className="flex items-center text-muted-foreground gap-2 text-sm">
              <Mail className="h-4 w-4" /> {user?.email || ''}
            </div>
            <div className="flex items-center text-muted-foreground gap-2 text-xs">
              <Shield className="h-3.5 w-3.5" /> Member since {memberSince}
            </div>
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            {isEditing ? (
              <>
                <Button variant="outline" onClick={() => { setName(user?.name || ''); setIsEditing(false); }}>Cancel</Button>
                <Button onClick={() => updateMutation.mutate(name)} isLoading={updateMutation.isPending}>Save Changes</Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-xl font-bold mb-4 font-serif">Learning Stats</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(stat => (
            <Card key={stat.label}>
              <CardContent className="p-6 flex flex-col items-center justify-center text-center">
                <div className="mb-2 p-3 bg-muted rounded-full">{stat.icon}</div>
                <div className="text-3xl font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-1">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
