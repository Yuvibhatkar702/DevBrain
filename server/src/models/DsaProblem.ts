import mongoose from 'mongoose';

const solutionSchema = new mongoose.Schema({
  language: { type: String, required: true },
  code: { type: String, required: true },
  timeComplexity: { type: String },
  spaceComplexity: { type: String },
  notes: { type: String },
});

const dsaProblemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    url: { type: String },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    platform: { type: String },
    status: { type: String, enum: ['todo', 'attempted', 'solved'], default: 'todo' },
    topic: { type: String },
    tags: [{ type: String }],
    solutions: [solutionSchema],
    lastAttemptDate: { type: Date },
  },
  { timestamps: true }
);

dsaProblemSchema.index({ user: 1, difficulty: 1 });
dsaProblemSchema.index({ user: 1, topic: 1 });

export default mongoose.model('DsaProblem', dsaProblemSchema);
