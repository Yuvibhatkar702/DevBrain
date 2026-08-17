import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    description: { type: String },
    technologies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Technology' }],
    status: { type: String, enum: ['planning', 'planned', 'in_progress', 'completed', 'Completed', 'paused'], default: 'planning' },
    githubUrl: { type: String },
    liveUrl: { type: String },
    tasks: [{ title: String, isCompleted: Boolean }],
  },
  { timestamps: true }
);

projectSchema.index({ user: 1 });

export default mongoose.model('Project', projectSchema);
