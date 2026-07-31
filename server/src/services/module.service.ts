import { ModuleRepository } from '../repositories/module.repository';
import { ApiError } from '../utils/ApiError';
import Topic from '../models/Topic';

export class ModuleService {
  private repo = new ModuleRepository();

  async findAll(techId: string, userId: string, pagination: any) {
    return this.repo.findAll(techId, userId, pagination);
  }
  async findById(userId: string, id: string) {
    const mod = await this.repo.findById(id);
    if (!mod || mod.user.toString() !== userId.toString()) throw new ApiError(404, 'Module not found');
    return mod;
  }
  async create(userId: string, techId: string, data: any) {
    if (data.order === undefined || data.order === 0) {
      const count = await this.repo.count(techId, userId);
      data.order = count + 1;
    }
    return this.repo.create({ ...data, user: userId, technology: techId });
  }
  async update(userId: string, id: string, data: any) {
    await this.findById(userId, id);
    return this.repo.update(id, data);
  }
  async delete(userId: string, id: string) {
    await this.findById(userId, id);
    // Cascade: delete all topics belonging to this module
    await Topic.deleteMany({ module: id });
    return this.repo.delete(id);
  }
}
