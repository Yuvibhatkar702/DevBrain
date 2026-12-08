import { z } from 'zod/v4';

const text = z.string().trim().min(1);

export const interviewQuestion = z.object({ question: text, focusArea: text, hint: text });
export const interviewFeedback = z.object({
  score: z.number().int().min(0).max(10),
  verdict: text,
  strengths: z.array(text),
  missingPoints: z.array(text),
  idealAnswer: text,
  followUpQuestion: text,
});
export const topicQuiz = z.object({
  questions: z.array(z.object({
    question: text,
    options: z.array(text).length(4),
    correctIndex: z.number().int().min(0).max(3),
    explanation: text,
  })).length(5),
});
export const smartNotes = z.object({
  title: text,
  summary: text,
  structuredNotes: text,
  importantQuestions: z.array(z.object({ question: text, answer: text })).min(1).max(6),
  flashcards: z.array(z.object({ front: text, back: text })).min(1).max(8),
});
export const studyPlan = z.object({
  tasks: z.array(z.object({
    title: text,
    subjectName: z.string().optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
  })).min(1).max(4),
});
