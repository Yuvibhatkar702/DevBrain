import { Router, Request, Response, NextFunction } from 'express';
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
