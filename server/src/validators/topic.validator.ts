import { z } from 'zod';

const codeExampleSchema = z.object({
  title: z.string().min(1),
  code: z.string().min(1),
  language: z.string().min(1),
  description: z.string().optional(),
});

export const createTopicSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    content: z.string().min(1, 'Content is required'),
    order: z.number().optional(),
    isCompleted: z.boolean().optional(),
    codeExamples: z.array(codeExampleSchema).optional(),
    practiceTasks: z.array(z.string()).optional(),
    interviewQuestions: z.array(z.string()).optional(),
  }),
  params: z.object({
    moduleId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
  }),
});

export const updateTopicSchema = z.object({
  body: createTopicSchema.shape.body.partial(),
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format'),
  }),
});
