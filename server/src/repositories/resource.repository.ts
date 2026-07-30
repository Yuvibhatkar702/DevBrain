import Resource from '../models/Resource.js';

export class ResourceRepository {
  async findAll(userId: string, filters: any, pagination: any) {
    const query: any = { user: userId };
    if (filters.type) query.type = filters.type;
    if (filters.technology) query.technology = filters.technology;
    if (filters.status) query.status = filters.status;
    if (filters.priority) query.priority = filters.priority;
    if (filters.difficulty) query.difficulty = filters.difficulty;
    if (filters.search) query.title = { $regex: filters.search, $options: 'i' };
    if (filters.isFavorite !== undefined) query.isFavorite = filters.isFavorite;
    if (filters.tags) query.tags = { $in: Array.isArray(filters.tags) ? filters.tags : [filters.tags] };

    return Resource.find(query)
      .sort(pagination.sort ? { [pagination.sort]: pagination.order === 'desc' ? -1 : 1 } : { createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .populate('technology', 'name slug icon')
      .exec();
  }

  async findById(id: string) {
    return Resource.findById(id).populate('technology', 'name slug icon').exec();
  }

  async create(data: any) {
    return Resource.create(data);
  }

  async update(id: string, data: any) {
    return Resource.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
  }

  async delete(id: string) {
    return Resource.findByIdAndDelete(id).exec();
  }

  async count(userId: string, filters: any) {
    const query: any = { user: userId };
    if (filters.type) query.type = filters.type;
    // other filters similar to findAll...
    return Resource.countDocuments(query).exec();
  }

  async updateLastOpened(id: string) {
    return Resource.findByIdAndUpdate(id, { lastAccessedAt: new Date() }, { new: true }).exec();
  }
}
