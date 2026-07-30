import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
    language: { type: String, default: 'en' },
    defaultDifficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    defaultPriority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    sidebarCollapsed: { type: Boolean, default: false },
    notificationPreferences: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Settings', settingsSchema);
