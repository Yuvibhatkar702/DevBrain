import StudySession from '../models/StudySession.js';

export class StudySessionRepository {
  async findByDateRange(userId: string, start: Date, end: Date) {
    return StudySession.find({ user: userId, startTime: { $gte: start, $lte: end } }).exec();
  }
  async create(data: any) { return StudySession.create(data); }
  async update(id: string, data: any) { return StudySession.findByIdAndUpdate(id, data, { new: true }).exec(); }
  async delete(id: string) { return StudySession.findByIdAndDelete(id).exec(); }
  async getStats(userId: string, period: string) { return []; } // Simplified for brevity
}
