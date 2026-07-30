import mongoose from 'mongoose';

const revisionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    itemType: { type: String, required: true },
    itemId: { type: mongoose.Schema.Types.ObjectId, required: true },
    level: { type: Number, min: 0, max: 7, default: 0 },
    nextRevisionDate: { type: Date, required: true },
    lastRevisedAt: { type: Date },
    revisionCount: { type: Number, default: 0 },
    isCustom: { type: Boolean, default: false },
    customDate: { type: Date },
  },
  { timestamps: true }
);

revisionSchema.index({ user: 1, nextRevisionDate: 1 });

export default mongoose.model('Revision', revisionSchema);
