export class ProgressService {
  async getOverview(userId: string) { return { total: 0 }; }
  async getWeekly(userId: string) { return []; }
  async getMonthly(userId: string) { return []; }
  async getStreak(userId: string) { return { current: 0, max: 0 }; }
}
