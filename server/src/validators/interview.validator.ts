import { z } from 'zod';

export const createInterviewQuestionSchema = z.object({
  body: z.object({
    technology: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID').optional(),
    question: z.string().min(1, 'Question is required'),
    answer: z.string().min(1, 'Answer is required'),
    category: z.string().optional(),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const updateInterviewQuestionSchema = z.object({
  body: createInterviewQuestionSchema.shape.body.partial().extend({
    isMastered: z.boolean().optional()
  }),
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
  }),
});
