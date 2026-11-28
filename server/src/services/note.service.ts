import { NoteRepository } from '../repositories/note.repository';
import { ApiError } from '../utils/ApiError';
import { GamificationService } from './gamification.service.js';
export class NoteService {
  private repo = new NoteRepository();
  async findAll(userId: string, filters: any, pagination: any) { return this.repo.findAll(userId, filters, pagination); }
  async findById(userId: string, id: string) {
    const doc = await this.repo.findById(id);
    if (!doc || doc.user.toString() !== userId.toString()) throw new ApiError(404, 'Not found');
    return doc;
  }
  async create(userId: string, data: any) {
    const created = await this.repo.create({ ...data, user: userId });
    await GamificationService.awardXp(userId.toString(), 15);
    return created;
  }
  async update(userId: string, id: string, data: any) { await this.findById(userId, id); return this.repo.update(id, data); }
  async delete(userId: string, id: string) { await this.findById(userId, id); return this.repo.delete(id); }
}
