import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    technology: { type: mongoose.Schema.Types.ObjectId, ref: 'Technology' },
    title: { type: String, required: true },
    url: { type: String, required: true },
    type: { type: String, required: true }, // article, video, etc
    description: { type: String },
    tags: [{ type: String }],
    notes: { type: String },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

resourceSchema.index({ user: 1, type: 1 });
resourceSchema.index({ user: 1, technology: 1 });

export default mongoose.model('Resource', resourceSchema);
