import mongoose from 'mongoose';
import { connectDB } from './src/config/db';
import { ProjectService } from './src/services/project.service';

async function run() {
  await connectDB();
  const service = new ProjectService();
  
  // Find a user to act as
  const User = mongoose.model('User');
  const user = await User.findOne({});
  if (!user) {
    console.log('No user found');
    process.exit(1);
  }

  const payload = {
    name: 'DSA',
    description: 'this is the my project',
    status: 'completed',
    githubUrl: 'https://github.com/Yuv...',
    liveUrl: 'http://localhost:5173/p',
    tech: ['next']
  };

  try {
    const result = await service.create(user._id.toString(), payload);
    console.log('Success:', result);
  } catch (err: any) {
    console.error('Error name:', err.name);
    console.error('Error message:', err.message);
    if (err.errors) {
      console.error('Validation errors:', err.errors);
    }
  }
  process.exit(0);
}

run();
