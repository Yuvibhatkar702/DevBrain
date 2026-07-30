import { z } from 'zod';

const solutionSchema = z.object({
  language: z.string().min(1),
  code: z.string().min(1),
  timeComplexity: z.string().optional(),
  spaceComplexity: z.string().optional(),
  notes: z.string().optional(),
});

export const createDsaProblemSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    url: z.string().url('Invalid URL').optional(),
    difficulty: z.enum(['easy', 'medium', 'hard']),
    platform: z.string().optional(),
    status: z.enum(['todo', 'attempted', 'solved']).optional(),
    topic: z.string().optional(),
    tags: z.array(z.string()).optional(),
    solutions: z.array(solutionSchema).optional(),
  }),
});

export const updateDsaProblemSchema = z.object({
  body: createDsaProblemSchema.shape.body.partial().extend({
    lastAttemptDate: z.string().datetime().optional()
  }),
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
  }),
});
