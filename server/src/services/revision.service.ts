import { RevisionRepository } from '../repositories/revision.repository';
export class RevisionService {
  private repo = new RevisionRepository();
  async findDue(userId: string, date: Date) { return this.repo.findDue(userId, date); }
  async findAll(userId: string, pagination: any) { return this.repo.findAll(userId, pagination); }
  async create(userId: string, data: any) { return this.repo.create({ ...data, user: userId }); }
  async complete(userId: string, id: string) { return this.repo.complete(id); }
  async delete(userId: string, id: string) { return this.repo.delete(id); }
}
