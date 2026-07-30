import Project from '../models/Project.js';

export class ProjectRepository {
  async findAll(userId: string, filters: any, pagination: any) {
    return Project.find({ user: userId, ...filters })
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .exec();
  }
  async findById(id: string) { return Project.findById(id).exec(); }
  async create(data: any) { return Project.create(data); }
  async update(id: string, data: any) { return Project.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec(); }
  async delete(id: string) { return Project.findByIdAndDelete(id).exec(); }
}
