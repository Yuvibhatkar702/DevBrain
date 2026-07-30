import { Router } from 'express';
import authRoutes from './auth.routes';
import technologyRoutes from './technology.routes';
import moduleRoutes from './module.routes';
import topicRoutes from './topic.routes';
import resourceRoutes from './resource.routes';
import dsaRoutes from './dsa.routes';
import interviewRoutes from './interview.routes';
import noteRoutes from './note.routes';
import projectRoutes from './project.routes';
import bookmarkRoutes from './bookmark.routes';
import todoRoutes from './todo.routes';
import revisionRoutes from './revision.routes';
import studySessionRoutes from './study-session.routes';
import progressRoutes from './progress.routes';
import searchRoutes from './search.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/technologies', technologyRoutes);
router.use('/modules', moduleRoutes);
router.use('/topics', topicRoutes);
router.use('/resources', resourceRoutes);
router.use('/dsa', dsaRoutes);
router.use('/interview', interviewRoutes);
router.use('/notes', noteRoutes);
router.use('/projects', projectRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/todos', todoRoutes);
router.use('/revisions', revisionRoutes);
router.use('/study-sessions', studySessionRoutes);
router.use('/progress', progressRoutes);
router.use('/search', searchRoutes);

export default router;
