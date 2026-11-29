import { z } from 'zod';

export const createTodoSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    deadline: z.string().datetime().optional(),
    scheduledDate: z.string().datetime().optional(),
    technology: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID').optional(),
    topic: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID').optional(),
    reminder: z.string().datetime().optional(),
  }),
});

export const updateTodoSchema = z.object({
  body: createTodoSchema.shape.body.partial().extend({
    isCompleted: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
  }),
});
