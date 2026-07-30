import mongoose from 'mongoose';

const interviewQuestionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    technology: { type: mongoose.Schema.Types.ObjectId, ref: 'Technology' },
    question: { type: String, required: true },
    answer: { type: String, required: true },
    category: { type: String },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'] },
    isMastered: { type: Boolean, default: false },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

interviewQuestionSchema.index({ user: 1, category: 1 });
interviewQuestionSchema.index({ user: 1, technology: 1 });

export default mongoose.model('InterviewQuestion', interviewQuestionSchema);
