import Revision from '../models/Revision.js';
import { RevisionRepository } from '../repositories/revision.repository';
import { ApiError } from '../utils/ApiError.js';

export class RevisionService {
  private repo = new RevisionRepository();
  async findDue(userId: string, date: Date) { return this.repo.findDue(userId, date); }
  async findAll(userId: string, pagination: any) { return this.repo.findAll(userId, pagination); }
  async create(userId: string, data: any) { return this.repo.create({ ...data, user: userId }); }
  async complete(userId: string, id: string) {
    const rev = await Revision.findById(id);
    if (!rev || rev.user.toString() !== userId.toString()) throw new ApiError(404, 'Revision item not found');
    return this.repo.complete(id);
  }
  async delete(userId: string, id: string) {
    const rev = await Revision.findById(id);
    if (!rev || rev.user.toString() !== userId.toString()) throw new ApiError(404, 'Revision item not found');
    return this.repo.delete(id);
  }
}
