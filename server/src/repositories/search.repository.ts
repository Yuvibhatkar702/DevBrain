import Technology from '../models/Technology.js';
import Module from '../models/Module.js';
import Topic from '../models/Topic.js';
import Resource from '../models/Resource.js';
import Note from '../models/Note.js';
import DsaProblem from '../models/DsaProblem.js';
import InterviewQuestion from '../models/InterviewQuestion.js';

export class SearchRepository {
  async globalSearch(userId: string, query: string, limit = 20) {
    const trimmed = query.trim();
    if (!trimmed) {
      return { technologies: [], modules: [], topics: [], resources: [], notes: [], dsaProblems: [], interviewQuestions: [] };
    }
    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');

    const [technologies, modules, topics, resources, notes, dsaProblems, interviewQuestions] = await Promise.all([
      Technology.find({ user: userId, $or: [{ name: regex }, { description: regex }] }).limit(limit).lean().exec(),
      Module.find({ user: userId, title: regex }).populate('technology', 'name').limit(limit).lean().exec(),
      Topic.find({ user: userId, $or: [{ title: regex }, { content: regex }] })
        .populate({ path: 'module', select: 'title technology' })
        .limit(limit)
        .lean()
        .exec(),
      Resource.find({ user: userId, $or: [{ title: regex }, { notes: regex }, { url: regex }] }).limit(limit).lean().exec(),
      Note.find({ user: userId, $or: [{ title: regex }, { content: regex }] }).limit(limit).lean().exec(),
      DsaProblem.find({ user: userId, $or: [{ title: regex }, { topic: regex }, { platform: regex }] }).limit(limit).lean().exec(),
      InterviewQuestion.find({ user: userId, $or: [{ question: regex }, { answer: regex }, { category: regex }] }).limit(limit).lean().exec(),
    ]);

    return { technologies, modules, topics, resources, notes, dsaProblems, interviewQuestions };
  }
}
