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
router.use(aiLimiter);

const tutorRequest = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'ai']),
    content: z.string().trim().min(1).max(12000),
  })).min(1).max(12),
  noteId: z.string().regex(/^[0-9a-f]{24}$/i).optional(),
});

router.post('/study-tutor', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = tutorRequest.safeParse(req.body);
    if (!input.success) throw new ApiError(400, 'Please enter a shorter study question.');
    const note = input.data.noteId
      ? await new NoteService().findById(req.user!._id.toString(), input.data.noteId)
      : null;
    const reply = await AiService.chatWithTutor({
      topicTitle: note?.title || 'the subject in the student question',
      contextNotes: note?.content || '',
      chatHistory: input.data.messages,
    });
    res.json(ApiResponse.success({ reply }, 'Study response ready'));
  } catch (err) { next(err); }
});

router.post('/mock-interview', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await AiService.runMockInterview(req.body);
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
    const result = await AiService.generateTopicQuiz(req.body);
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

    const result = await AiService.generateSmartNotesFromDocument({ title, rawText });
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
