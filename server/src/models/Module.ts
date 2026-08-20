import mongoose from 'mongoose';
import slugify from 'slugify';

const moduleSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    technology: { type: mongoose.Schema.Types.ObjectId, ref: 'Technology', required: true },
    title: { type: String, required: true },
    slug: { type: String },
    description: { type: String },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['not_started', 'in_progress', 'completed'], default: 'not_started' },
    completionPercentage: { type: Number, default: 0 },
  },
  { timestamps: true }
);

moduleSchema.index({ user: 1, technology: 1, slug: 1 }, { unique: true });

moduleSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    if (!this.slug || !this.slug.match(/-\d{4}$/)) {
      this.slug = slugify(this.title, { lower: true, strict: true, trim: true });
    }
  }
  next();
});

export default mongoose.model('Module', moduleSchema);
