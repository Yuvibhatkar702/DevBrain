import StudySession from '../models/StudySession.js';

export class StudySessionRepository {
  async findAll(userId: string) {
    return StudySession.find({ user: userId }).exec();
  }
  async findByDateRange(userId: string, start: Date, end: Date) {
    return StudySession.find({ user: userId, date: { $gte: start, $lte: end } }).exec();
  }
  async create(data: any) { return StudySession.create(data); }
  async update(id: string, data: any) { return StudySession.findByIdAndUpdate(id, data, { new: true }).exec(); }
  async delete(id: string) { return StudySession.findByIdAndDelete(id).exec(); }
  async getStats(userId: string, period: string) { return []; } // Simplified for brevity

  async incrementPing(userId: string, durationMinutes: number) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    const session = await StudySession.findOneAndUpdate(
      { 
        user: userId, 
        type: 'Platform Usage',
        date: { $gte: today, $lte: endOfDay }
      },
      { $inc: { durationMinutes } },
      { new: true }
    ).exec();

    if (session) return session;

    return StudySession.create({
      user: userId,
      date: new Date(),
      type: 'Platform Usage',
      durationMinutes
    });
  }
}
