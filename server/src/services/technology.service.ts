import { AiService } from './ai.service';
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

  async getFullSubjectData(userId: string, id: string) {
    const tech: any = await this.findById(userId, id);
    const modules = await Module.find({ technology: id, user: userId }).sort({ order: 1 }).lean();
    const moduleIds = modules.map((m: any) => m._id);
    const topics = await Topic.find({ module: { $in: moduleIds }, user: userId }).sort({ order: 1 }).lean();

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
    const tech: any = await this.findById(userId, id);
    
    let syllabusData: { 
      module: string; 
      topics: { title: string; notes: string; fileName: string; code: string }[] 
    }[] = [];
    
    // Call Mistral AI to dynamically generate the syllabus
    try {
      syllabusData = await AiService.generateSyllabus(tech.name);
    } catch (err) {
      console.error("AI Generation failed:", err);
      throw new ApiError(500, "Failed to generate syllabus with AI");
    }

    let moduleOrder = 0;
    for (const modItem of syllabusData) {
      let moduleDoc = await Module.findOne({
        user: userId,
        technology: tech._id,
        title: modItem.module
      });

      if (!moduleDoc) {
        const moduleSlug = modItem.module.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        moduleDoc = await Module.create({
          user: userId,
          technology: tech._id,
          title: modItem.module,
          slug: moduleSlug,
          order: moduleOrder++,
        });
      }

      let topicOrder = 0;
      for (const topicObj of modItem.topics) {
        const topicSlug = topicObj.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const existingTopic = await Topic.findOne({
          user: userId,
          module: moduleDoc._id,
          title: topicObj.title
        });

        if (!existingTopic) {
          await Topic.create({
            user: userId,
            module: moduleDoc._id,
            title: topicObj.title,
            slug: topicSlug,
            content: topicObj.notes || '',
            order: topicOrder++,
            isCompleted: false,
            codeExamples: [{ 
              name: topicObj.fileName || 'example.js', 
              content: topicObj.code || '' 
            }],
            resources: ['https://developer.mozilla.org/']
          });
        }
      }
    }

    return { message: `AI syllabus imported successfully for ${tech.name}!` };
  }
}