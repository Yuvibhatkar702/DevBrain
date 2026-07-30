import { z } from 'zod';

export const createResourceSchema = z.object({
  body: z.object({
    technology: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Technology ID format').optional(),
    title: z.string().min(1, 'Title is required'),
    url: z.string().url('Invalid URL'),
    type: z.string().min(1, 'Type is required'),
    tags: z.array(z.string()).optional(),
    notes: z.string().optional(),
  }),
});

export const updateResourceSchema = z.object({
  body: createResourceSchema.shape.body.partial().extend({
    isRead: z.boolean().optional()
  }),
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
  }),
});
