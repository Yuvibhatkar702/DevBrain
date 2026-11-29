import { TodoRepository } from '../repositories/todo.repository';
import { ApiError } from '../utils/ApiError';

export class TodoService {
  private repo = new TodoRepository();

  async findAll(userId: string, filters: any, pagination: any) {
    return this.repo.findAll(userId, filters, pagination);
  }

  async findById(userId: string, id: string) {
    const doc = await this.repo.findById(id);
    if (!doc || doc.user.toString() !== userId.toString()) throw new ApiError(404, 'Not found');
    return doc;
  }

  async create(userId: string, data: any) {
    if (data.topic) {
      const existing = await this.repo.findDuplicateTopic(userId, data.topic);
      if (existing) {
        throw ApiError.badRequest('This topic is already in your active study plan.');
      }
    }
    return this.repo.create({
      ...data,
      user: userId,
      scheduledDate: data.scheduledDate ? new Date(data.scheduledDate) : new Date(),
    });
  }

  async update(userId: string, id: string, data: any) {
    await this.findById(userId, id);
    return this.repo.update(id, data);
  }

  async delete(userId: string, id: string) {
    await this.findById(userId, id);
    return this.repo.delete(id);
  }

  async toggleComplete(userId: string, id: string) {
    await this.findById(userId, id);
    return this.repo.toggleComplete(id);
  }

  async carryForward(userId: string) {
    return this.repo.carryForwardPastIncomplete(userId);
  }
}
