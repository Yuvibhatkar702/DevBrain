import mongoose from 'mongoose';
import User from '../models/User.js';
import Topic from '../models/Topic.js';
import DsaProblem from '../models/DsaProblem.js';
import Note from '../models/Note.js';
import StudySession from '../models/StudySession.js';
import Revision from '../models/Revision.js';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
  icon: string;
}

const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_step', title: 'First Step', description: 'Complete your first roadmap topic', xpBonus: 25, icon: '🚀' },
  { id: 'topic_master', title: 'Syllabus Sprinter', description: 'Complete 10+ roadmap topics', xpBonus: 75, icon: '📚' },
  { id: 'dsa_starter', title: 'DSA Initiated', description: 'Solve your first DSA problem', xpBonus: 30, icon: '💻' },
  { id: 'dsa_grinder', title: 'Problem Crusher', description: 'Solve 10+ DSA problems', xpBonus: 100, icon: '⚡' },
  { id: 'note_taker', title: 'Knowledge Builder', description: 'Create 3+ notes or smart summaries', xpBonus: 40, icon: '📝' },
  { id: 'deep_learner', title: 'Deep Focus', description: 'Log 5+ hours of active study time', xpBonus: 60, icon: '⏱️' },
  { id: 'revision_pro', title: 'Memory Master', description: 'Complete 3+ spaced repetition reviews', xpBonus: 40, icon: '🧠' },
  { id: 'rising_dev', title: 'Rising Developer', description: 'Reach Level 3 (400+ XP)', xpBonus: 50, icon: '🏆' },
];

const LEVEL_TITLES = [
  'Code Rookie',
  'Syntax Explorer',
  'Bug Hunter',
  'Stack Builder',
  'System Crafter',
  'Placement Ready',
  '10x Engineer',
];

export function computeLevelInfo(xp: number) {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  const level = Math.floor(Math.sqrt(safeXp / 100)) + 1;
  const currentLevelMinXp = Math.pow(level - 1, 2) * 100;
  const nextLevelMinXp = Math.pow(level, 2) * 100;
  const progressPct = Math.min(
    100,
    Math.round(((safeXp - currentLevelMinXp) / Math.max(1, nextLevelMinXp - currentLevelMinXp)) * 100)
  );
  const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];

  return {
    xp: safeXp,
    level,
    levelTitle: title,
    currentLevelMinXp,
    nextLevelMinXp,
    progressPct,
  };
}

export class GamificationService {
  static async awardXp(userId: string, amount: number) {
    if (!amount || amount <= 0) return;
    try {
      await User.findByIdAndUpdate(userId, { $inc: { xp: amount } }).exec();
    } catch {
      // Non-critical XP update
    }
  }

  static async getOverview(userId: string) {
    const uid = new mongoose.Types.ObjectId(userId);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [
      user,
      topicsCompleted,
      dsaSolved,
      notesCount,
      revisionsDone,
      totalMinutesAgg,
      weeklyTopics,
      weeklyDsa,
      weeklyMinutesAgg,
    ] = await Promise.all([
      User.findById(uid).select('name xp streak leaderboardOptIn unlockedAchievements').lean(),
      Topic.countDocuments({ user: uid, isCompleted: true }),
      DsaProblem.countDocuments({ user: uid, status: 'solved' }),
      Note.countDocuments({ user: uid }),
      Revision.countDocuments({ user: uid, revisionCount: { $gte: 1 } }),
      StudySession.aggregate([
        { $match: { user: uid } },
        { $group: { _id: null, total: { $sum: '$durationMinutes' } } },
      ]),
      Topic.countDocuments({ user: uid, isCompleted: true, updatedAt: { $gte: sevenDaysAgo } }),
      DsaProblem.countDocuments({ user: uid, status: 'solved', updatedAt: { $gte: sevenDaysAgo } }),
      StudySession.aggregate([
        { $match: { user: uid, date: { $gte: sevenDaysAgo } } },
        { $group: { _id: null, total: { $sum: '$durationMinutes' } } },
      ]),
    ]);

    const totalMinutes = totalMinutesAgg?.[0]?.total || 0;
    const weeklyMinutes = weeklyMinutesAgg?.[0]?.total || 0;
    const levelInfo = computeLevelInfo(user?.xp || 0);

    const conditionMap: Record<string, boolean> = {
      first_step: topicsCompleted >= 1,
      topic_master: topicsCompleted >= 10,
      dsa_starter: dsaSolved >= 1,
      dsa_grinder: dsaSolved >= 10,
      note_taker: notesCount >= 3,
      deep_learner: totalMinutes >= 300,
      revision_pro: revisionsDone >= 3,
      rising_dev: levelInfo.level >= 3,
    };

    const existingIds = new Set((user?.unlockedAchievements || []).map((a: any) => a.id));
    const newlyUnlocked: Array<{ id: string; unlockedAt: Date }> = [];
    let bonusXp = 0;

    for (const def of ACHIEVEMENTS) {
      if (conditionMap[def.id] && !existingIds.has(def.id)) {
        newlyUnlocked.push({ id: def.id, unlockedAt: new Date() });
        bonusXp += def.xpBonus;
      }
    }

    if (newlyUnlocked.length > 0) {
      await User.findByIdAndUpdate(uid, {
        $push: { unlockedAchievements: { $each: newlyUnlocked } },
        $inc: { xp: bonusXp },
      });
    }

    const finalLevelInfo = computeLevelInfo((user?.xp || 0) + bonusXp);
    const unlockedSet = new Set([
      ...Array.from(existingIds),
      ...newlyUnlocked.map((u) => u.id),
    ]);

    const achievements = ACHIEVEMENTS.map((def) => ({
      ...def,
      unlocked: unlockedSet.has(def.id),
    }));

    const weeklyChallenges = [
      {
        id: 'weekly_topics',
        title: 'Complete 5 Topics This Week',
        current: Math.min(5, weeklyTopics),
        target: 5,
        rewardXp: 100,
        completed: weeklyTopics >= 5,
      },
      {
        id: 'weekly_dsa',
        title: 'Solve 3 DSA Problems This Week',
        current: Math.min(3, weeklyDsa),
        target: 3,
        rewardXp: 120,
        completed: weeklyDsa >= 3,
      },
      {
        id: 'weekly_focus',
        title: 'Study 120 Minutes This Week',
        current: Math.min(120, weeklyMinutes),
        target: 120,
        rewardXp: 80,
        completed: weeklyMinutes >= 120,
      },
    ];

    return {
      ...finalLevelInfo,
      streak: user?.streak?.current || 0,
      leaderboardOptIn: user?.leaderboardOptIn ?? true,
      stats: {
        topicsCompleted,
        dsaSolved,
        notesCount,
        totalHours: Math.round((totalMinutes / 60) * 10) / 10,
      },
      achievements,
      weeklyChallenges,
    };
  }

  static async getLeaderboard(currentUserId: string) {
    const users = await User.find({ leaderboardOptIn: { $ne: false } })
      .select('name xp streak')
      .sort({ xp: -1, createdAt: 1 })
      .limit(25)
      .lean();

    return users.map((u: any, idx: number) => {
      const info = computeLevelInfo(u.xp || 0);
      return {
        rank: idx + 1,
        name: u.name,
        xp: info.xp,
        level: info.level,
        levelTitle: info.levelTitle,
        streak: u.streak?.current || 0,
        isCurrentUser: u._id.toString() === currentUserId.toString(),
      };
    });
  }

  static async setLeaderboardOptIn(userId: string, optIn: boolean) {
    const updated = await User.findByIdAndUpdate(
      userId,
      { leaderboardOptIn: optIn },
      { new: true }
    ).select('leaderboardOptIn');
    return { leaderboardOptIn: updated?.leaderboardOptIn ?? optIn };
  }
}
