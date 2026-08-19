import { TechnologyRepository } from '../repositories/technology.repository.js';
import { ApiError } from '../utils/ApiError.js';
import Module from '../models/Module.js';
import Topic from '../models/Topic.js';
import { seedReactForUser } from '../utils/autoSeed.js';

export class TechnologyService {
  private repo = new TechnologyRepository();

  async findAll(userId: string, filters: any, pagination: any) {
    let technologies = await this.repo.findAll(userId, filters, pagination);

    // If user has no React technology yet, seed it automatically
    const hasReact = technologies.some((t: any) => t.name?.toLowerCase().includes('react'));
    if (!hasReact && (!filters || Object.keys(filters).length === 0)) {
      await seedReactForUser(userId);
      technologies = await this.repo.findAll(userId, filters, pagination);
    }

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
          moduleCount: modules.length,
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

  async getFullSubjectData(userId: string, id: string) {
    const tech: any = await this.findById(userId, id);
    let modules = await Module.find({ technology: id, user: userId }).sort({ order: 1 }).lean();
    let moduleIds = modules.map((m: any) => m._id);
    let topics = await Topic.find({ module: { $in: moduleIds }, user: userId }).sort({ order: 1 }).lean();

    // If this is React and topics are incomplete/missing on production, auto-seed on the fly!
    if (tech.name?.toLowerCase().includes('react') && topics.length < 120) {
      await seedReactForUser(userId.toString());
      modules = await Module.find({ technology: id, user: userId }).sort({ order: 1 }).lean();
      moduleIds = modules.map((m: any) => m._id);
      topics = await Topic.find({ module: { $in: moduleIds }, user: userId }).sort({ order: 1 }).lean();
    }

    const moduleMap = new Map();
    modules.forEach((m: any) => moduleMap.set(m._id.toString(), m.title));

    const mappedTopics = topics.map((t: any) => ({
      id: t._id,
      phase: moduleMap.get(t.module.toString()) || 'General Topics',
      moduleId: t.module,
      title: t.title,
      completed: t.isCompleted,
      notes: t.content,
      codeFiles: t.codeExamples,
      references: t.resources
    }));

    return {
      id: tech._id,
      name: tech.name,
      color: tech.color || 'bg-indigo-600',
      iconType: tech.icon || 'folder',
      phases: modules.map((m: any) => ({ id: m._id, name: m.title })),
      topics: mappedTopics
    };
  }

  async create(userId: string, data: any) {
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
    const modules = await Module.find({ technology: id });
    const moduleIds = modules.map(m => m._id);
    await Topic.deleteMany({ module: { $in: moduleIds } });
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

  async seedPresetSyllabus(userId: string, id: string, presetType: string) {
    return { message: "Presets disabled" };
  }
}