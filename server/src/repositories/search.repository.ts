import Technology from '../models/Technology.js';
import Module from '../models/Module.js';

export class SearchRepository {
  async globalSearch(userId: string, query: string, limit = 20) {
    const regex = new RegExp(query, 'i');
    const [technologies, modules] = await Promise.all([
      Technology.find({ user: userId, name: { $regex: regex } }).limit(limit).exec(),
      Module.find({ user: userId, title: { $regex: regex } }).limit(limit).exec(),
      // Add other models here
    ]);
    return { technologies, modules, topics: [], resources: [], notes: [], dsaProblems: [], interviewQuestions: [] };
  }
}
