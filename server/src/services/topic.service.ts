import { TopicRepository } from '../repositories/topic.repository';
import { ApiError } from '../utils/ApiError';
import { AiService } from './ai.service.js';
import { GamificationService } from './gamification.service.js';
import Module from '../models/Module.js';
import Technology from '../models/Technology.js';

export class TopicService {
  private repo = new TopicRepository();

  async findAll(moduleId: string, userId: string, pagination: any) { return this.repo.findAll(moduleId, userId, pagination); }
  async findById(userId: string, id: string) {
    const topic = await this.repo.findById(id);
    if (!topic || topic.user.toString() !== userId.toString()) throw new ApiError(404, 'Topic not found');
    return topic;
  }
  async create(userId: string, moduleId: string, data: any) {
    if (data.order === undefined || data.order === 0) {
      const count = await this.repo.count(moduleId, userId);
      data.order = count + 1;
    }
    return this.repo.create({ ...data, user: userId, module: moduleId });
  }
  async update(userId: string, id: string, data: any) {
    const topic: any = await this.findById(userId, id);
    // Touch parent technology's updatedAt for "recently watched" sorting
    try {
      const mod: any = await Module.findById(topic.module);
      if (mod) await Technology.findByIdAndUpdate(mod.technology, { updatedAt: new Date() });
    } catch {}
    const updated = await this.repo.update(id, data);
    if (data.isCompleted === true && !topic.isCompleted) {
      await GamificationService.awardXp(userId.toString(), 25);
    }
    return updated;
  }
  async delete(userId: string, id: string) { await this.findById(userId, id); return this.repo.delete(id); }
  async addCodeExample(userId: string, id: string, data: any) { await this.findById(userId, id); return this.repo.addCodeExample(id, data); }
  async removeCodeExample(userId: string, id: string, exampleId: string) { await this.findById(userId, id); return this.repo.removeCodeExample(id, exampleId); }
  async findRecentlyOpened(userId: string, limit: number) { return this.repo.findRecentlyOpened(userId, limit); }
  async findStarred(userId: string) { return this.repo.findStarred(userId); }

  async chatWithTutor(userId: string, id: string, chatHistory: any[]) {
    const topic: any = await this.findById(userId, id);
    let phaseTitle = '';
    let subjectName = '';
    try {
      const mod: any = await Module.findById(topic.module).populate('technology');
      if (mod) {
        phaseTitle = mod.title || '';
        if (mod.technology) {
          subjectName = mod.technology.name || '';
        }
      }
    } catch {}

    return await AiService.chatWithTutor({
      topicTitle: topic.title,
      phaseTitle,
      subjectName,
      contextNotes: topic.content || '',
      chatHistory
    });
  }
}
