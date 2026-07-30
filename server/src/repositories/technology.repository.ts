import Technology from '../models/Technology.js';
import { Types } from 'mongoose';

export class TechnologyRepository {
  async findAll(userId: string, filters: any, pagination: any) {
    const query: any = { user: userId };
    if (filters.difficulty) query.difficulty = filters.difficulty;
    if (filters.status) query.status = filters.status;
    if (filters.search) query.name = { $regex: filters.search, $options: 'i' };
    if (filters.isFavorite !== undefined) query.isFavorite = filters.isFavorite;

    return Technology.find(query)
      .sort(pagination.sort ? { [pagination.sort]: pagination.order === 'desc' ? -1 : 1 } : { order: 1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .exec();
  }

  async findById(id: string) {
    return Technology.findById(id).exec();
  }

  async findBySlug(userId: string, slug: string) {
    return Technology.findOne({ user: userId, slug }).exec();
  }

  async create(data: any) {
    return Technology.create(data);
  }

  async update(id: string, data: any) {
    return Technology.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
  }

  async delete(id: string) {
    return Technology.findByIdAndDelete(id).exec();
  }

  async count(userId: string, filters: any) {
    const query: any = { user: userId };
    if (filters.difficulty) query.difficulty = filters.difficulty;
    if (filters.status) query.status = filters.status;
    if (filters.search) query.name = { $regex: filters.search, $options: 'i' };
    if (filters.isFavorite !== undefined) query.isFavorite = filters.isFavorite;
    return Technology.countDocuments(query).exec();
  }

  async reorder(id: string, order: number) {
    return Technology.findByIdAndUpdate(id, { order }, { new: true }).exec();
  }
}
