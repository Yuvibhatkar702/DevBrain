import { categoryNameLimit, documentTitleLimit } from '../../../shared/types/documentCategories.js';
import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true },
  name: { type: String, required: true },
  category: { type: String, trim: true, maxlength: categoryNameLimit, default: 'Other' },
  title: { type: String, trim: true, maxlength: documentTitleLimit },
  size: { type: Number, required: true },
  bytes: { type: Buffer, required: true, select: false },
}, { timestamps: true });
schema.index({ user: 1, createdAt: -1 });

export default mongoose.model('AcademicDocument', schema);
