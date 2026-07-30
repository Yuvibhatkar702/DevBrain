import { Router } from 'express';
import * as controller from '../controllers/search.controller';
import { authenticate } from '../middleware/auth';
const router = Router();
router.use(authenticate);
router.get('/', controller.globalSearch);
export default router;
