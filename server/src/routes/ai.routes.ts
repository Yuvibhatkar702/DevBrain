import { selectPassages } from '../services/material.js';
import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { NoteService } from '../services/note.service.js';
import { authenticate } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { uploadDocument } from '../middleware/upload.js';
import { AiService } from '../services/ai.service.js';
import { GamificationService } from '../services/gamification.service.js';
import { extractTextFromUploadedFile } from '../utils/documentParser.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import Technology from '../models/Technology.js';
import Topic from '../models/Topic.js';
import Todo from '../models/Todo.js';

const router = Router();
router.use(authenticate);
router.get('/health', (_req, res) => res.json(ApiResponse.success(AiService.health())));
router.use(aiLimiter);

async function material(req: Request, noteId: string | undefined, query: string) {
  if (req.file && noteId) throw new ApiError(400, 'Choose one source.');
  const note = noteId ? await new NoteService().findById(req.user!._id.toString(), noteId) : null;
  const raw = req.file ? await extractTextFromUploadedFile(req.file) : (note?.content || '').replace(/<[^>]+>/g, ' ');
  const passages = selectPassages(raw, query);
  if ((note || req.file) && !passages.length) throw new ApiError(400, 'No readable text. Try a text-based file or another note.');
  return {
    title: note?.title || req.file?.originalname || '',
    passages,
    text: passages.map(p => '[' + p.number + '] ' + p.content).join('\n'),
  };
}

// Retrieve only the signed-in student's source. This route never invokes a provider.
router.post('/browser-material', uploadDocument, async (req, res, next) => {
  try {
    const input = z.object({
      noteId: z.string().regex(/^[0-9a-f]{24}$/i).optional(),
      terms: z.string().max(800).default(''),
    }).safeParse(req.body);
    if (!input.success || (!input.data.noteId && !req.file)) throw new ApiError(400, 'Choose study material.');
    const result = await material(req, input.data.noteId, input.data.terms);
    res.json(ApiResponse.success(result));
  } catch (error) { next(error); }
});

router.post('/practice', uploadDocument, async (req, res, next) => {
  try {
    const data = z.object({
      mode: z.enum(['quiz', 'map']),
      topic: z.string().trim().min(1).max(180),
      noteId: z.string().regex(/^[0-9a-f]{24}$/i).optional(),
    }).safeParse(req.body);
    if (!data.success) throw new ApiError(400, 'Choose a topic up to 180 characters.');
    const {mode, topic, noteId} = data.data;
    const source = await material(req, noteId, topic);
    const result = mode === 'quiz'
      ? await AiService.generateTopicQuiz({ topicTitle: topic, notes: source.text })
      : await AiService.mindMap(topic, source.text);
    res.json(ApiResponse.success({ ...result, passages: source.passages }));
  } catch (error) { next(error); }
});

const tutorRequest = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'ai']),
    content: z.string().trim().min(1).max(12000),
  })).min(1).max(12),
  noteId: z.string().regex(/^[0-9a-f]{24}$/i).optional(),
});

router.post('/study-tutor', uploadDocument, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (typeof req.body?.messages === 'string') {
      try { req.body.messages = JSON.parse(req.body.messages); }
      catch { throw new ApiError(400, 'Invalid conversation.'); }
    }
    const input = tutorRequest.safeParse(req.body);
    if (!input.success) throw new ApiError(400, 'Please enter a shorter study question.');
    const source = await material(req, input.data.noteId, input.data.messages.at(-1)!.content);
    const reply = await AiService.chatWithTutor({
      topicTitle: source.title,
      contextNotes: source.text,
      chatHistory: input.data.messages,
    });
    res.json(ApiResponse.success({ reply, passages: source.passages }, 'Study response ready'));
  } catch (err) { next(err); }
});

router.post('/mock-interview', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const interview = z.object({
      topic: z.string().trim().min(1).max(250), difficulty: z.enum(['easy','medium','hard']).optional(),
      mode: z.enum(['ask','evaluate']), history: z.array(z.string().max(3000)).max(100).optional(),
      question: z.string().max(3000).optional(), userAnswer: z.string().max(10000).optional(),
    }).safeParse(req.body);
    if (!interview.success) throw new ApiError(400, 'Check the topic, question and answer length.');
    const result = await AiService.runMockInterview(interview.data);
    if (req.body?.mode === 'evaluate') {
      await GamificationService.awardXp(req.user!._id.toString(), 25);
    }
    res.json(ApiResponse.success(result, 'Mock interview response generated'));
  } catch (err) {
    next(err);
  }
});

router.post('/topic-quiz', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const quiz = z.object({ topicTitle: z.string().trim().min(1).max(500),
      subjectName: z.string().max(500).optional(), notes: z.string().optional() }).safeParse(req.body);
    if (!quiz.success) throw new ApiError(400, 'Please select a valid quiz topic.');
    const result = await AiService.generateTopicQuiz(quiz.data);
    await GamificationService.awardXp(req.user!._id.toString(), 20);
    res.json(ApiResponse.success(result, 'Topic quiz generated'));
  } catch (err) {
    next(err);
  }
});

router.post('/pdf-smart-notes', uploadDocument, async (req: Request, res: Response, next: NextFunction) => {
  try {
    let rawText = (req.body?.text || '').trim();
    const title = (req.body?.title || req.file?.originalname?.replace(/\.[^.]+$/, '') || '').trim();

    if (req.file) {
      rawText = await extractTextFromUploadedFile(req.file);
    }

    if (!rawText) {
      throw new ApiError(400, 'Please upload a PDF/PPTX/TXT file or paste study text.');
    }

    const result = req.body?.extractOnly === 'true'
      ? AiService.extractNotes(title, rawText)
      : await AiService.generateSmartNotesFromDocument({ title, rawText });
    await GamificationService.awardXp(req.user!._id.toString(), 20);
    res.json(ApiResponse.success(result, 'Smart notes generated successfully'));
  } catch (err) {
    next(err);
  }
});

router.post('/study-plan', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!._id;
    const [technologies, incompleteTopics, activeTodos] = await Promise.all([
      Technology.find({ user: userId }).select('name').limit(12).lean(),
      Topic.find({ user: userId, isCompleted: false }).select('title module').populate('module', 'technology').limit(25).lean(),
      Todo.find({ user: userId, isCompleted: false }).select('title').limit(15).lean(),
    ]);

    const topicsByTech = new Map<string, string[]>();
    for (const topic of incompleteTopics as any[]) {
      const techId = topic?.module?.technology?.toString();
      if (!techId) continue;
      const list = topicsByTech.get(techId) || [];
      list.push(topic.title);
      topicsByTech.set(techId, list);
    }

    const subjects = technologies.map((tech: any) => ({
      name: tech.name,
      incompleteTopics: topicsByTech.get(tech._id.toString()) || [],
    }));

    const existingTasks = activeTodos.map((t: any) => t.title);
    const suggestions = await AiService.generateStudyPlan({ subjects, existingTasks });

    const techByName = new Map<string, { _id: string; name: string }>();
    for (const tech of technologies as any[]) {
      techByName.set(tech.name.toLowerCase(), { _id: tech._id.toString(), name: tech.name });
    }

    const tasks = suggestions.map((s) => {
      const matched = s.subjectName ? techByName.get(s.subjectName.toLowerCase()) : undefined;
      return {
        title: s.title,
        priority: s.priority,
        technology: matched?._id,
        subjectName: matched?.name || s.subjectName,
      };
    });

    res.json(ApiResponse.success({ tasks }, 'Study plan suggestions generated'));
  } catch (err) {
    next(err);
  }
});

export default router;
