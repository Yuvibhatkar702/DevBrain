import mongoose from 'mongoose';
import slugify from 'slugify';

const technologySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    slug: { type: String },
    description: { type: String },
    icon: { type: String },
    color: { type: String },
    order: { type: Number, default: 0 },
    isFavorite: { type: Boolean, default: false },
    progress: { type: Number, default: 0 },
  },
  { timestamps: true }
);

technologySchema.index({ user: 1, slug: 1 }, { unique: true });

technologySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true, trim: true });
  }
  next();
});

export default mongoose.model('Technology', technologySchema);
