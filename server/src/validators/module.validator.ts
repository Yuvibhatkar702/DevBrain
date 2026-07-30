import { z } from 'zod';

export const createModuleSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    order: z.number().optional(),
    status: z.enum(['not_started', 'in_progress', 'completed']).optional(),
  }),
  params: z.object({
    techId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
  }),
});

export const updateModuleSchema = z.object({
  body: z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    order: z.number().optional(),
    status: z.enum(['not_started', 'in_progress', 'completed']).optional(),
  }),
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
  }),
});
