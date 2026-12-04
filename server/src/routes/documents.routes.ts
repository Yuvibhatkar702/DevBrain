import { isDocumentLabel, categoryNameLimit, documentTitleLimit } from '../../../shared/types/documentCategories.js';
import { Router } from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import { authenticate } from '../middleware/auth.js';
import AcademicDocument from '../models/AcademicDocument.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';

const router = Router();
const receive = multer({ storage: multer.memoryStorage(), limits: {
  fileSize: 15 * 1024 * 1024, files: 1, fields: 3, parts: 5, fieldSize: 2048,
}}).single('file');

router.use(authenticate);
router.use((_req, res, next) => { res.set('Cache-Control', 'private, no-store'); next(); });

router.get('/', async (req, res, next) => {
  try {
    const files = await AcademicDocument.find({ user: req.user!._id })
      .select('name title size category createdAt').sort({ createdAt: -1 }).lean();
    res.json(ApiResponse.success(files.map(file => ({ ...file, title: file.title ?? file.name, category: file.category ?? 'Other' }))));
  } catch (error) { next(error); }
});

router.post('/', (req, res, next) => {
  receive(req, res, error => {
    if (error?.code === 'LIMIT_FILE_SIZE') return next(new ApiError(413, 'Choose a file of 15 MB or smaller.'));
    if (error) return next(new ApiError(400, 'Choose one file to upload.'));
    next();
  });
}, async (req, res, next) => {
  try {
    if (!req.file?.size) throw new ApiError(400, 'Choose a non-empty file.');
    const value = req.body.name ?? req.file.originalname;
    const name = typeof value === 'string' ? value.split(/[\\/]/).pop()?.replace(/[\x00-\x1f\x7f]/g, '').trim() : '';
    if (!name || name.length > 255) throw new ApiError(400, 'Choose a filename of 1 to 255 characters.');
    const category = req.body.category ?? 'Other';
    if (!isDocumentLabel(category, categoryNameLimit)) throw new ApiError(400, 'Enter a category of 1 to 100 characters.');
    const title = req.body.title ?? name;
    if (!isDocumentLabel(title, documentTitleLimit)) throw new ApiError(400, 'Enter a document name of 1 to 255 characters.');
    const doc = await AcademicDocument.create({ user: req.user!._id, name, title, category, size: req.file.size, bytes: req.file.buffer });
    res.status(201).json(ApiResponse.created({ _id: doc._id, name, title: doc.title, category: doc.category, size: doc.size, createdAt: doc.createdAt }));
  } catch (error) { next(error); }
});

router.param('id', (_req, _res, next, id) => {
  next(mongoose.isObjectIdOrHexString(id) ? undefined : new ApiError(404, 'Document not found.'));
});
router.patch(['/:id', '/:id/category'], async (req, res, next) => {
  try {
    const category = req.body?.category;
    if (!isDocumentLabel(category, categoryNameLimit)) throw new ApiError(400, 'Enter a category of 1 to 100 characters.');
    const title = req.body.title;
    if (title !== undefined && !isDocumentLabel(title, documentTitleLimit)) throw new ApiError(400, 'Enter a document name of 1 to 255 characters.');
    const changes = { category: category.trim(), ...(title !== undefined ? { title: title.trim() } : {}) };
    const result = await AcademicDocument.updateOne({ _id: req.params.id, user: req.user!._id }, { $set: changes });
    if (!result.matchedCount) throw new ApiError(404, 'Document not found.');
    res.json(ApiResponse.success(changes));
  } catch (error) { next(error); }
});
router.get('/:id/download', async (req, res, next) => {
  try {
    const doc = await AcademicDocument.findOne({ _id: req.params.id, user: req.user!._id }).select('name +bytes');
    if (!doc) throw new ApiError(404, 'Document not found.');
    res.attachment(doc.name).type('application/octet-stream').set('X-Content-Type-Options', 'nosniff').send(doc.bytes);
  } catch (error) { next(error); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await AcademicDocument.deleteOne({ _id: req.params.id, user: req.user!._id });
    if (!result.deletedCount) throw new ApiError(404, 'Document not found.');
    res.sendStatus(204);
  } catch (error) { next(error); }
});
export default router;
