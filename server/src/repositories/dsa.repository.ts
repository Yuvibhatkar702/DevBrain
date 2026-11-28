import mongoose from 'mongoose';
import DsaProblem from '../models/DsaProblem.js';

export class DsaRepository {
  async findAll(userId: string, filters: any, pagination: any) {
    const query: any = { user: userId };
    if (filters.difficulty) query.difficulty = filters.difficulty;
    if (filters.topic) query.topic = filters.topic;
    if (filters.status) query.status = filters.status;
    if (filters.platform) query.platform = filters.platform;
    if (filters.search) query.title = { $regex: filters.search, $options: 'i' };
    if (filters.isFavorite !== undefined) query.isFavorite = filters.isFavorite;

    return DsaProblem.find(query)
      .sort(pagination.sort ? { [pagination.sort]: pagination.order === 'desc' ? -1 : 1 } : { createdAt: -1 })
      .skip(Number(pagination.skip) || 0)
      .limit(Number(pagination.limit) || 100)
      .exec();
  }

  async findById(id: string) {
    return DsaProblem.findById(id).exec();
  }

  async create(data: any) {
    return DsaProblem.create(data);
  }

  async update(id: string, data: any) {
    return DsaProblem.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
  }

  async delete(id: string) {
    return DsaProblem.findByIdAndDelete(id).exec();
  }

  async count(userId: string, filters: any) {
    return DsaProblem.countDocuments({ user: userId, ...filters }).exec(); // Simplified for brevity
  }

  async getStats(userId: string) {
    const uid = new mongoose.Types.ObjectId(userId);
    return DsaProblem.aggregate([
      { $match: { user: uid } },
      { $facet: {
        total: [{ $count: 'count' }],
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        byDifficulty: [{ $group: { _id: '$difficulty', count: { $sum: 1 } } }],
        byTopic: [
          { $match: { topic: { $exists: true, $ne: '' } } },
          { $group: { _id: '$topic', count: { $sum: 1 } } },
          { $sort: { count: -1 } }
        ]
      }}
    ]).exec();
  }
}
