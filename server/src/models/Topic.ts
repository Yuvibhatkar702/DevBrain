import mongoose from 'mongoose';
import slugify from 'slugify';

const codeExampleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  code: { type: String, required: true },
  language: { type: String, required: true },
  description: { type: String },
});

const topicSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    module: { type: mongoose.Schema.Types.ObjectId, ref: 'Module', required: true },
    title: { type: String, required: true },
    slug: { type: String },
    content: { type: String, required: true },
    order: { type: Number, default: 0 },
    isCompleted: { type: Boolean, default: false },
    codeExamples: [codeExampleSchema],
    practiceTasks: [{ type: String }],
    interviewQuestions: [{ type: String }],
  },
  { timestamps: true }
);

topicSchema.index({ user: 1, module: 1, slug: 1 }, { unique: true });

topicSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true, trim: true });
  }
  next();
});

export default mongoose.model('Topic', topicSchema);
