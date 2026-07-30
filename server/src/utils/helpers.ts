import slugify from 'slugify';
import { ResourceType } from '../../../shared/types/index.js'; // Assuming shared types exist

export const generateSlug = (text: string): string => {
  return slugify(text, { lower: true, strict: true, trim: true });
};

export const detectResourceType = (url: string): string => { // Returning string to avoid strict enum issues if type mismatch
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'video';
  if (url.includes('github.com')) return 'github';
  if (url.includes('medium.com')) return 'article';
  if (url.includes('dev.to')) return 'article';
  if (url.includes('stackoverflow.com')) return 'article';
  if (url.includes('reddit.com')) return 'article';
  if (url.endsWith('.pdf')) return 'pdf';
  return 'documentation'; // default fallback
};

export const calculateProgress = (completed: number, total: number): number => {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
};

export const getNextRevisionDate = (level: number): Date => {
  const intervals = [0, 1, 3, 7, 15, 30, 90];
  const daysToAdd = intervals[Math.min(level, intervals.length - 1)];
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  return date;
};

export const paginateQuery = (query: any, page: number = 1, limit: number = 10, sort?: string, order: 'asc'|'desc' = 'desc') => {
  const skip = (page - 1) * limit;
  let q = query.skip(skip).limit(limit);
  if (sort) {
    q = q.sort({ [sort]: order === 'desc' ? -1 : 1 });
  }
  return q;
};
