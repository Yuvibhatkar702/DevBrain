import { z } from 'zod';

const taskSchema = z.object({
  title: z.string().min(1),
  isCompleted: z.boolean().default(false),
});

export const createProjectSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    description: z.string().optional(),
    technologies: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/)).optional(),
    status: z.enum(['planning', 'in_progress', 'completed', 'paused']).optional(),
    githubUrl: z.string().url().optional(),
    liveUrl: z.string().url().optional(),
    tasks: z.array(taskSchema).optional(),
  }),
});

export const updateProjectSchema = z.object({
  body: createProjectSchema.shape.body.partial(),
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
  }),
});
