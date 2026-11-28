import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/auth.js';
import { GamificationService } from '../services/gamification.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';

const router = Router();
router.use(authenticate);

router.get('/overview', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await GamificationService.getOverview(req.user!._id.toString());
    res.json(ApiResponse.success(data, 'Gamification overview fetched'));
  } catch (err) {
    next(err);
  }
});

router.get('/leaderboard', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await GamificationService.getLeaderboard(req.user!._id.toString());
    res.json(ApiResponse.success(data, 'Leaderboard fetched'));
  } catch (err) {
    next(err);
  }
});

router.patch('/opt-in', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await GamificationService.setLeaderboardOptIn(
      req.user!._id.toString(),
      Boolean(req.body?.optIn)
    );
    res.json(ApiResponse.success(data, 'Leaderboard preference updated'));
  } catch (err) {
    next(err);
  }
});

export default router;
