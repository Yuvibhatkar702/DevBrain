import mongoose from 'mongoose';

const projectTaskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  stage: { type: String, default: 'Development', trim: true },
  startDate: { type: Date },
  endDate: { type: Date },
  effortHours: { type: Number, default: 0, min: 0 },
  isCompleted: { type: Boolean, default: false },
});

const projectMilestoneSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  isCompleted: { type: Boolean, default: false },
});

const projectSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    description: { type: String },
    technologies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Technology' }],
    tech: [{ type: String }],
    status: {
      type: String,
      enum: ['planning', 'planned', 'in_progress', 'completed', 'Completed', 'paused'],
      default: 'planning',
    },
    githubUrl: { type: String },
    liveUrl: { type: String },
    startDate: { type: Date },
    targetEndDate: { type: Date },
    tasks: [projectTaskSchema],
    milestones: [projectMilestoneSchema],
  },
  { timestamps: true }
);

projectSchema.index({ user: 1 });

export default mongoose.model('Project', projectSchema);
