import { ResourceRepository } from '../repositories/resource.repository';
import { ApiError } from '../utils/ApiError';

export class ResourceService {
  private repo = new ResourceRepository();
  async findAll(userId: string, filters: any, pagination: any) { return this.repo.findAll(userId, filters, pagination); }
  async findById(userId: string, id: string) {
    const res = await this.repo.findById(id);
    if (!res || res.user.toString() !== userId.toString()) throw new ApiError(404, 'Not found');
    return res;
  }
  async create(userId: string, data: any) { return this.repo.create({ ...data, user: userId }); }
  async update(userId: string, id: string, data: any) { await this.findById(userId, id); return this.repo.update(id, data); }
  async delete(userId: string, id: string) { await this.findById(userId, id); return this.repo.delete(id); }
}
