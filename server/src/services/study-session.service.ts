import StudySession from '../models/StudySession.js';
import { StudySessionRepository } from '../repositories/study-session.repository';
import { ApiError } from '../utils/ApiError.js';
import { GamificationService } from './gamification.service.js';

export class StudySessionService {
  private repo = new StudySessionRepository();
  async findAll(userId: string) { return this.repo.findAll(userId); }
  async findByDateRange(userId: string, start: Date, end: Date) { return this.repo.findByDateRange(userId, start, end); }
  async incrementPing(userId: string, durationMinutes: number) {
    const res = await this.repo.incrementPing(userId, durationMinutes);
    await GamificationService.awardXp(userId.toString(), Math.max(1, durationMinutes) * 2);
    return res;
  }
  async create(userId: string, data: any) { return this.repo.create({ ...data, user: userId }); }
  async update(userId: string, id: string, data: any) {
    const doc = await StudySession.findById(id);
    if (!doc || doc.user.toString() !== userId.toString()) throw new ApiError(404, 'Study session not found');
    return this.repo.update(id, data);
  }
  async delete(userId: string, id: string) {
    const doc = await StudySession.findById(id);
    if (!doc || doc.user.toString() !== userId.toString()) throw new ApiError(404, 'Study session not found');
    return this.repo.delete(id);
  }
}
