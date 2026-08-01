import { TechnologyRepository } from '../repositories/technology.repository';
import { ApiError } from '../utils/ApiError';
import Module from '../models/Module.js';
import Topic from '../models/Topic.js';

export class TechnologyService {
  private repo = new TechnologyRepository();

  async findAll(userId: string, filters: any, pagination: any) {
    const technologies = await this.repo.findAll(userId, filters, pagination);

    const result = await Promise.all(
      technologies.map(async (tech: any) => {
        const techObj = tech.toObject ? tech.toObject() : tech;
        const modules = await Module.find({ technology: tech._id });
        const moduleIds = modules.map((m) => m._id);

        const totalTopics = await Topic.countDocuments({ module: { $in: moduleIds } });
        const completedTopics = await Topic.countDocuments({ module: { $in: moduleIds }, isCompleted: true });
        const progress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

        return {
          ...techObj,
          totalTopics,
          completedTopics,
          progress,
        };
      })
    );

    return result;
  }
  async findById(userId: string, id: string) {
    const tech = await this.repo.findById(id);
    if (!tech || tech.user.toString() !== userId.toString()) throw new ApiError(404, 'Technology not found');
    return tech;
  }
  async create(userId: string, data: any) {
    // Generate slug
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return this.repo.create({ ...data, user: userId, slug });
  }
  async update(userId: string, id: string, data: any) {
    const tech = await this.findById(userId, id);
    if (data.name) {
      data.slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }
    return this.repo.update(id, data);
  }
  async delete(userId: string, id: string) {
    await this.findById(userId, id);
    
    // Find all modules for this technology
    const modules = await Module.find({ technology: id });
    const moduleIds = modules.map(m => m._id);
    
    // Delete all topics belonging to those modules
    await Topic.deleteMany({ module: { $in: moduleIds } });
    
    // Delete modules
    await Module.deleteMany({ technology: id });
    
    return this.repo.delete(id);
  }
  async toggleFavorite(userId: string, id: string) {
    const tech: any = await this.findById(userId, id);
    return this.repo.update(id, { isFavorite: !tech.isFavorite });
  }
  async reorder(userId: string, id: string, order: number) {
    await this.findById(userId, id);
    return this.repo.reorder(id, order);
  }
}
