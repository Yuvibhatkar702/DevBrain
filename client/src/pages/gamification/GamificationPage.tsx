import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Flame, Target, Lock, CheckCircle2, Eye, EyeOff, Loader2, Sparkles } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Card, CardContent, Badge } from '@/components/ui';
import api from '@/lib/api';

export default function GamificationPage() {
  const queryClient = useQueryClient();

  const { data: overview, isLoading } = useQuery({
    queryKey: ['gamification-overview'],
    queryFn: async () => ((await api.get('/gamification/overview')) as any).data,
  });

  const { data: leaderboard = [], isLoading: loadingBoard } = useQuery({
    queryKey: ['gamification-leaderboard'],
    queryFn: async () => ((await api.get('/gamification/leaderboard')) as any).data || [],
  });

  const optInMutation = useMutation({
    mutationFn: async (nextOptIn: boolean) => {
      const res: any = await api.patch('/gamification/opt-in', { optIn: nextOptIn });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['gamification-overview'] });
      queryClient.invalidateQueries({ queryKey: ['gamification-leaderboard'] });
      toast.success(data.leaderboardOptIn ? 'You are visible on the leaderboard!' : 'You opted out of the public leaderboard.');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update privacy setting'),
  });

  if (isLoading) {
    return (
      <div className="p-12 flex items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading XP & achievements...
      </div>
    );
  }

  const {
    xp = 0,
    level = 1,
    levelTitle = 'Code Rookie',
    nextLevelMinXp = 100,
    progressPct = 0,
    streak = 0,
    leaderboardOptIn = true,
    achievements = [],
    weeklyChallenges = [],
  } = overview || {};

  const unlockedCount = achievements.filter((a: any) => a.unlocked).length;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="desk-page max-w-6xl mx-auto space-y-8 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif">XP, Achievements & Leaderboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Earn XP by completing topics (+25), solving DSA (+40), writing notes (+15), quizzes (+20), and studying daily.
          </p>
        </div>
        <button
          type="button"
          onClick={() => optInMutation.mutate(!leaderboardOptIn)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border bg-card text-xs font-semibold hover:bg-muted transition-colors"
        >
          {leaderboardOptIn ? <Eye className="h-4 w-4 text-emerald-500" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}
          {leaderboardOptIn ? 'Leaderboard: Visible (Opted In)' : 'Leaderboard: Hidden (Opted Out)'}
        </button>
      </div>

      {/* Level & XP Hero */}
      <Card className="bg-gradient-to-br from-muted/60 via-card to-card border-foreground/15">
        <CardContent className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-foreground text-background flex flex-col items-center justify-center shadow-sm">
                <span className="text-[10px] uppercase tracking-wider opacity-75">LVL</span>
                <span className="text-2xl font-bold leading-none">{level}</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold font-serif">{levelTitle}</h2>
                  <Badge variant="secondary">{xp} XP</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {Math.max(0, nextLevelMinXp - xp)} XP needed to reach Level {level + 1}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-xl font-bold text-orange-500">
                  <Flame className="h-5 w-5" /> {streak}
                </div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Day Streak</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-xl font-bold text-amber-500">
                  <Trophy className="h-5 w-5" /> {unlockedCount}/{achievements.length}
                </div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Badges</div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground font-medium">
              <span>Level Progress</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-foreground rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Challenges */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 font-serif">
          <Target className="h-5 w-5 text-emerald-500" /> Weekly Challenges
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {weeklyChallenges.map((ch: any) => {
            const pct = Math.min(100, Math.round((ch.current / Math.max(1, ch.target)) * 100));
            return (
              <Card key={ch.id} className={ch.completed ? 'border-emerald-500/40 bg-emerald-500/5' : ''}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm">{ch.title}</h3>
                    <Badge variant={ch.completed ? 'success' : 'outline'}>+{ch.rewardXp} XP</Badge>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${ch.completed ? 'bg-emerald-500' : 'bg-foreground'}`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{ch.current} / {ch.target}</span>
                    {ch.completed && <span className="text-emerald-600 font-semibold inline-flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Done</span>}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Achievements + Optional Leaderboard */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2 font-serif">
            <Sparkles className="h-5 w-5 text-amber-500" /> Achievements
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {achievements.map((a: any) => (
              <Card key={a.id} className={a.unlocked ? 'border-amber-500/40 bg-amber-500/5' : 'opacity-65'}>
                <CardContent className="p-4 flex items-start gap-3">
                  <div className="text-2xl shrink-0">{a.unlocked ? a.icon : <Lock className="h-5 w-5 text-muted-foreground mt-1" />}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-sm truncate">{a.title}</h3>
                      <Badge variant={a.unlocked ? 'success' : 'outline'}>+{a.xpBonus} XP</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{a.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2 font-serif">
            <Trophy className="h-5 w-5 text-yellow-500" /> Optional Leaderboard
          </h2>
          <Card>
            <CardContent className="p-0 divide-y">
              {loadingBoard ? (
                <div className="p-8 text-center text-sm text-muted-foreground">Loading leaderboard...</div>
              ) : leaderboard.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">No opted-in learners on the board yet.</div>
              ) : (
                leaderboard.map((entry: any) => (
                  <div
                    key={`${entry.rank}-${entry.name}`}
                    className={`px-4 py-3 flex items-center justify-between gap-3 ${entry.isCurrentUser ? 'bg-muted/60 font-semibold' : ''}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-6 text-center text-xs font-bold ${entry.rank <= 3 ? 'text-amber-500' : 'text-muted-foreground'}`}>
                        #{entry.rank}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm truncate">
                          {entry.name} {entry.isCurrentUser && <span className="text-[11px] text-primary">(You)</span>}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          Lvl {entry.level} • {entry.levelTitle}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold">{entry.xp} XP</div>
                      <div className="text-[11px] text-orange-500">{entry.streak}d streak</div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
