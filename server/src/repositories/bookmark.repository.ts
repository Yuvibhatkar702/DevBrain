import Bookmark from '../models/Bookmark.js';

export class BookmarkRepository {
  async toggle(userId: string, itemType: string, itemId: string) {
    const existing = await Bookmark.findOne({ user: userId, itemType, itemId });
    if (existing) {
      await Bookmark.findByIdAndDelete(existing._id);
      return { bookmarked: false };
    } else {
      await Bookmark.create({ user: userId, itemType, itemId });
      return { bookmarked: true };
    }
  }
  async findAll(userId: string, itemType?: string, pagination?: any) {
    const query = { user: userId, ...(itemType && { itemType }) };
    return Bookmark.find(query)
      .populate('itemId')
      .skip(pagination?.skip || 0)
      .limit(pagination?.limit || 0)
      .exec();
  }
  async isBookmarked(userId: string, itemType: string, itemId: string) {
    const b = await Bookmark.exists({ user: userId, itemType, itemId });
    return !!b;
  }
  async delete(id: string) { return Bookmark.findByIdAndDelete(id).exec(); }
}
