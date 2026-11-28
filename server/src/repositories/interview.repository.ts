import InterviewQuestion from '../models/InterviewQuestion.js';

export class InterviewRepository {
  async findAll(userId: string, filters: any, pagination: any) {
    const query: any = { user: userId };
    if (filters?.category) query.category = filters.category;
    if (filters?.difficulty) query.difficulty = String(filters.difficulty).toLowerCase();
    if (filters?.isMastered !== undefined) query.isMastered = filters.isMastered === 'true' || filters.isMastered === true;
    if (filters?.search) query.question = { $regex: filters.search, $options: 'i' };

    return InterviewQuestion.find(query)
      .sort(pagination?.sort ? { [pagination.sort]: pagination.order === 'desc' ? -1 : 1 } : { createdAt: -1 })
      .skip(Number(pagination?.skip) || 0)
      .limit(Number(pagination?.limit) || 100)
      .exec();
  }
  async findById(id: string) { return InterviewQuestion.findById(id).exec(); }
  async create(data: any) { return InterviewQuestion.create(data); }
  async update(id: string, data: any) { return InterviewQuestion.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec(); }
  async delete(id: string) { return InterviewQuestion.findByIdAndDelete(id).exec(); }
  async count(userId: string, filters: any) { return InterviewQuestion.countDocuments({ user: userId, ...filters }).exec(); }
  async getStats(userId: string) { return InterviewQuestion.aggregate([{ $match: { user: userId } }, { $group: { _id: '$category', count: { $sum: 1 } } }]).exec(); }
}
