import mongoose from 'mongoose';
import StudySession from '../models/StudySession.js';
import Topic from '../models/Topic.js';
import User from '../models/User.js';
import Technology from '../models/Technology.js';
import Module from '../models/Module.js';

export class ProgressService {
  async getOverview(userId: string) {
    const uid = new mongoose.Types.ObjectId(userId);

    // 1. Learning Hours
    const sessionAgg = await StudySession.aggregate([
      { $match: { user: uid } },
      { $group: { _id: null, totalMinutes: { $sum: '$durationMinutes' } } }
    ]);
    const totalMinutes = sessionAgg.length > 0 ? sessionAgg[0].totalMinutes : 0;
    const learningHours = Math.round(totalMinutes / 60);

    // 2. Topics Completed & Goal
    const totalTopics = await Topic.countDocuments({ user: uid });
    const topicsCompleted = await Topic.countDocuments({ user: uid, isCompleted: true });
    const goalCompletion = totalTopics > 0 ? Math.round((topicsCompleted / totalTopics) * 100) : 0;

    // 3. Current Streak
    const user = await User.findById(uid);
    const currentStreak = user?.streak?.current || 0;

    // 4. Weekly Activity (Last 7 Days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const weeklySessions = await StudySession.find({
      user: uid,
      date: { $gte: sevenDaysAgo }
    });

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyDataMap = new Map();
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      weeklyDataMap.set(days[d.getDay()], { name: days[d.getDay()], study: 0, dsa: 0 });
    }

    weeklySessions.forEach(session => {
      const dayName = days[new Date(session.date).getDay()];
      if (weeklyDataMap.has(dayName)) {
        const dayData = weeklyDataMap.get(dayName);
        const hours = session.durationMinutes / 60;
        if (session.type === 'dsa') {
          dayData.dsa += hours;
        } else {
          dayData.study += hours;
        }
      }
    });

    // Format numbers to 1 decimal place max
    const weeklyActivity = Array.from(weeklyDataMap.values()).map(d => ({
      name: d.name,
      study: Math.round(d.study * 10) / 10,
      dsa: Math.round(d.dsa * 10) / 10
    }));

    // 5. Time Distribution (by Type)
    const typeAgg = await StudySession.aggregate([
      { $match: { user: uid } },
      { $group: { _id: '$type', totalMinutes: { $sum: '$durationMinutes' } } }
    ]);
    const timeDistribution = typeAgg.map(t => ({
      name: t._id === 'dsa' ? 'DSA' : t._id === 'project' ? 'Projects' : 'Study',
      value: t.totalMinutes
    })).filter(t => t.value > 0);

    // Fallback if no sessions
    if (timeDistribution.length === 0) {
      timeDistribution.push({ name: 'No Data', value: 1 });
    }

    // 6. Technology Progress
    const technologies = await Technology.find({ user: uid });
    const techProgressList = [];

    for (const tech of technologies) {
      const modules = await Module.find({ technology: tech._id });
      const moduleIds = modules.map((m) => m._id);

      const techTotalTopics = await Topic.countDocuments({ module: { $in: moduleIds } });
      const techCompletedTopics = await Topic.countDocuments({ module: { $in: moduleIds }, isCompleted: true });
      const progress = techTotalTopics > 0 ? Math.round((techCompletedTopics / techTotalTopics) * 100) : 0;

      techProgressList.push({
        name: tech.name,
        progress
      });
    }

    // Sort by progress desc, limit to top 5
    techProgressList.sort((a, b) => b.progress - a.progress);
    const techProgress = techProgressList.slice(0, 5);

    return {
      learningHours,
      topicsCompleted,
      goalCompletion,
      currentStreak,
      weeklyActivity,
      timeDistribution,
      techProgress
    };
  }

  async getWeekly(userId: string) { return []; }
  async getMonthly(userId: string) { return []; }
  async getStreak(userId: string) { return { current: 0, max: 0 }; }
}
