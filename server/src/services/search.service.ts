import { SearchRepository } from '../repositories/search.repository';
export class SearchService {
  private repo = new SearchRepository();
  async globalSearch(userId: string, query: string, limit?: number) { return this.repo.globalSearch(userId, query, limit); }
}
