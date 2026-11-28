import { DsaRepository } from '../repositories/dsa.repository';
import { ApiError } from '../utils/ApiError';
import { GamificationService } from './gamification.service.js';

export class DsaService {
  private repo = new DsaRepository();
  async findAll(userId: string, filters: any, pagination: any) { return this.repo.findAll(userId, filters, pagination); }
  async findById(userId: string, id: string) {
    const doc = await this.repo.findById(id);
    if (!doc || doc.user.toString() !== userId.toString()) throw new ApiError(404, 'Not found');
    return doc;
  }
  async create(userId: string, data: any) {
    const created = await this.repo.create({ ...data, user: userId });
    if (data.status === 'solved') {
      await GamificationService.awardXp(userId.toString(), 40);
    }
    return created;
  }
  async update(userId: string, id: string, data: any) {
    const existing = await this.findById(userId, id);
    const updated = await this.repo.update(id, data);
    if (data.status === 'solved' && existing.status !== 'solved') {
      await GamificationService.awardXp(userId.toString(), 40);
    }
    return updated;
  }
  async delete(userId: string, id: string) { await this.findById(userId, id); return this.repo.delete(id); }
  async getStats(userId: string) {
    const raw: any[] = await this.repo.getStats(userId);
    const facet = raw?.[0] || {};
    const total = facet.total?.[0]?.count || 0;
    const diffMap: Record<string, number> = { Easy: 0, Medium: 0, Hard: 0 };
    for (const d of facet.byDifficulty || []) {
      const key = String(d._id || '').toLowerCase();
      if (key === 'easy') diffMap.Easy = d.count;
      else if (key === 'medium') diffMap.Medium = d.count;
      else if (key === 'hard') diffMap.Hard = d.count;
    }
    return {
      total,
      byDifficulty: diffMap,
      byStatus: facet.byStatus || [],
      byTopic: facet.byTopic || [],
    };
  }
}
