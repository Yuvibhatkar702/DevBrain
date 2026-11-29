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

export default router;
