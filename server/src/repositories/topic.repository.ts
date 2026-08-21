import Topic from '../models/Topic.js';

export class TopicRepository {
  async findAll(moduleId: string, userId: string, pagination: any) {
    return Topic.find({ module: moduleId, user: userId })
      .sort({ order: 1, createdAt: 1 })
      .skip(pagination?.skip || 0)
      .limit(pagination?.limit || 0)
      .exec();
  }

  async findById(id: string) {
    return Topic.findById(id).exec();
  }

  async create(data: any) {
    return Topic.create(data);
  }

  async update(id: string, data: any) {
    return Topic.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
  }

  async delete(id: string) {
    return Topic.findByIdAndDelete(id).exec();
  }

  async count(moduleId: string, userId: string) {
    return Topic.countDocuments({ module: moduleId, user: userId }).exec();
  }

  async countByStatus(moduleId: string, userId: string) {
    return Topic.aggregate([
      { $match: { module: moduleId, user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]).exec();
  }

  async addCodeExample(topicId: string, codeExample: any) {
    return Topic.findByIdAndUpdate(topicId, { $push: { codeExamples: codeExample } }, { new: true }).exec();
  }

  async removeCodeExample(topicId: string, exampleId: string) {
    return Topic.findByIdAndUpdate(topicId, { $pull: { codeExamples: { _id: exampleId } } }, { new: true }).exec();
  }

  async updateLastOpened(id: string) {
    return Topic.findByIdAndUpdate(id, { lastOpenedAt: new Date() }, { new: true }).exec();
  }

  async findRecentlyOpened(userId: string, limit: number) {
    return Topic.find({ user: userId, lastOpenedAt: { $ne: null } })
      .sort({ lastOpenedAt: -1 })
      .limit(limit)
      .populate('module', 'title technology')
      .exec();
  }

  async findStarred(userId: string) {
    return Topic.find({ user: userId, isStarred: true })
      .sort({ updatedAt: -1 })
      .populate({
        path: 'module',
        select: 'title technology',
        populate: {
          path: 'technology',
          select: 'name color iconType slug'
        }
      })
      .exec();
  }
}
