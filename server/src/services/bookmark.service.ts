import { BookmarkRepository } from '../repositories/bookmark.repository';
export class BookmarkService {
  private repo = new BookmarkRepository();
  async toggle(userId: string, itemType: string, itemId: string) { return this.repo.toggle(userId, itemType, itemId); }
  async findAll(userId: string, itemType?: string, pagination?: any) { return this.repo.findAll(userId, itemType, pagination); }
  async isBookmarked(userId: string, itemType: string, itemId: string) { return this.repo.isBookmarked(userId, itemType, itemId); }
}
