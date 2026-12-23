import rooms from './rooms.routes.js';
import { Router } from 'express';
import authRoutes from './auth.routes';
import technologyRoutes from './technology.routes';
import moduleRoutes from './module.routes';
import topicRoutes from './topic.routes';
import documentRoutes from './documents.routes.js';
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
import uploadRoutes from './upload.routes';
import billingRoutes from './billing.routes.js';
import compilerRoutes from './compiler.routes.js';
import aiRoutes from './ai.routes';
import gamificationRoutes from './gamification.routes';

import mongoose from 'mongoose';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use('/rooms', rooms);
router.use('/billing', billingRoutes);
router.use('/auth', authRoutes);
router.use('/technologies', technologyRoutes);
router.use('/modules', moduleRoutes);
router.use('/topics', topicRoutes);
router.use('/resources', resourceRoutes);
router.use('/documents', documentRoutes);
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
router.use('/upload', uploadRoutes);
router.use('/compiler', compilerRoutes);
router.use('/ai', aiRoutes);
router.use('/gamification', gamificationRoutes);

router.get('/diagnostics', authenticate, async (req, res) => {
  try {
    const techId = req.query.techId as string;
    const dbName = mongoose.connection.name;
    const dbHost = mongoose.connection.host;
    
    let targetTech = null;
    if (techId && mongoose.Types.ObjectId.isValid(techId)) {
      targetTech = await mongoose.model('Technology').findById(techId).exec();
    }
    
    const allTechsCount = await mongoose.model('Technology').countDocuments({}).exec();
    const userTechsCount = await mongoose.model('Technology').countDocuments({ user: req.user!._id }).exec();
    
    res.json({
      success: true,
      currentUser: {
        id: req.user!._id,
        email: req.user!.email
      },
      database: {
        name: dbName,
        host: dbHost
      },
      counts: {
        totalTechnologies: allTechsCount,
        userTechnologies: userTechsCount
      },
      targetTechnology: targetTech ? {
        id: targetTech._id,
        name: targetTech.name,
        user: targetTech.user,
        userMatches: targetTech.user.toString() === req.user!._id.toString()
      } : null
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
