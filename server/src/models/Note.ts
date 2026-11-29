import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    content: { type: String, default: '' },
    parentNote: { type: mongoose.Schema.Types.ObjectId, ref: 'Note' },
    flashcards: [{ _id: false, front: { type: String, required: true }, back: { type: String, required: true } }],
    tags: [{ type: String }],
    isPinned: { type: Boolean, default: false },
    color: { type: String },
  },
  { timestamps: true }
);

noteSchema.index({ user: 1 });

export default mongoose.model('Note', noteSchema);
