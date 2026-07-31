import Module from '../models/Module.js';

export class ModuleRepository {
  async findAll(techId: string, userId: string, pagination: any) {
    return Module.find({ technology: techId, user: userId })
      .sort({ order: 1, createdAt: 1 })
      .skip(pagination?.skip || 0)
      .limit(pagination?.limit || 0)
      .exec();
  }

  async findById(id: string) {
    return Module.findById(id).exec();
  }

  async create(data: any) {
    return Module.create(data);
  }

  async update(id: string, data: any) {
    return Module.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
  }

  async delete(id: string) {
    return Module.findByIdAndDelete(id).exec();
  }

  async count(techId: string, userId: string) {
    return Module.countDocuments({ technology: techId, user: userId }).exec();
  }

  async countByStatus(techId: string, userId: string) {
    return Module.aggregate([
      { $match: { technology: techId, user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]).exec();
  }
}
