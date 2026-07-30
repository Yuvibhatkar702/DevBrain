import Revision from '../models/Revision.js';
import { getNextRevisionDate } from '../utils/helpers';

export class RevisionRepository {
  async findDue(userId: string, date: Date) {
    return Revision.find({ user: userId, nextRevisionDate: { $lte: date } }).exec();
  }
  async findAll(userId: string, pagination: any) {
    return Revision.find({ user: userId }).skip(pagination.skip).limit(pagination.limit).exec();
  }
  async create(data: any) { return Revision.create(data); }
  async complete(id: string) {
    const revision = await Revision.findById(id);
    if (!revision) return null;
    revision.revisionCount += 1;
    revision.level += 1;
    revision.lastRevisedAt = new Date();
    // Assuming getNextRevisionDate exists in helpers
    revision.nextRevisionDate = getNextRevisionDate(revision.level);
    return revision.save();
  }
  async delete(id: string) { return Revision.findByIdAndDelete(id).exec(); }
  async findByItem(userId: string, itemType: string, itemId: string) {
    return Revision.findOne({ user: userId, itemType, itemId }).exec();
  }
}
