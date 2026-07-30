import { Router } from 'express';
import * as controller from '../controllers/bookmark.controller';
import { authenticate } from '../middleware/auth';
const router = Router();
router.use(authenticate);
router.get('/', controller.findAll);
router.post('/toggle', controller.toggle);
router.get('/check/:itemType/:itemId', controller.check);
export default router;
