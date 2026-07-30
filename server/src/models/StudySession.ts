import mongoose from 'mongoose';

const studySessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    type: { type: String, required: true },
    technology: { type: mongoose.Schema.Types.ObjectId, ref: 'Technology' },
    durationMinutes: { type: Number, required: true },
    notes: { type: String },
  },
  { timestamps: true }
);

studySessionSchema.index({ user: 1, date: 1 });

export default mongoose.model('StudySession', studySessionSchema);
