import { z } from 'zod';

export const createNoteSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    content: z.string().min(1, 'Content is required'),
    parentNote: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID').optional(),
    tags: z.array(z.string()).optional(),
    color: z.string().optional(),
  }),
});

export const updateNoteSchema = z.object({
  body: createNoteSchema.shape.body.partial().extend({
    isPinned: z.boolean().optional()
  }),
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
  }),
});
