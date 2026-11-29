import mongoose from 'mongoose';

const todoSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    deadline: { type: Date },
    scheduledDate: { type: Date, default: Date.now },
    technology: { type: mongoose.Schema.Types.ObjectId, ref: 'Technology' },
    topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
    isCompleted: { type: Boolean, default: false },
    completedAt: { type: Date },
    reminder: { type: Date },
  },
  { timestamps: true }
);

todoSchema.index({ user: 1, isCompleted: 1 });

export default mongoose.model('Todo', todoSchema);
