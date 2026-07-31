import { StudySessionRepository } from '../repositories/study-session.repository';
export class StudySessionService {
  private repo = new StudySessionRepository();
  async findAll(userId: string) { return this.repo.findAll(userId); }
  async findByDateRange(userId: string, start: Date, end: Date) { return this.repo.findByDateRange(userId, start, end); }
  async incrementPing(userId: string, durationMinutes: number) { return this.repo.incrementPing(userId, durationMinutes); }
  async create(userId: string, data: any) { return this.repo.create({ ...data, user: userId }); }
  async update(userId: string, id: string, data: any) { return this.repo.update(id, data); }
  async delete(userId: string, id: string) { return this.repo.delete(id); }
}
