import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import User from '../models/User.js';
import Technology from '../models/Technology.js';
import Module from '../models/Module.js';
import Topic from '../models/Topic.js';
import { TechnologyService } from '../services/technology.service.js';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/devbrain';

const techService = new TechnologyService();

const PRESETS = [
  { preset: 'os', title: 'Operating Systems', description: 'Master Processes, Threads, CPU Scheduling, Deadlocks, Memory Management, and Paging.', icon: 'server', color: 'bg-indigo-500', slug: 'operating-systems' },
  { preset: 'git', title: 'Git & GitHub', description: 'Master Version Control, Branching, Merging, Rebasing, and collaborative workflows.', icon: 'git-branch', color: 'bg-orange-500', slug: 'git' },
  { preset: 'oop', title: 'Object-Oriented Programming', description: 'Master Classes, Objects, Inheritance, Polymorphism, Abstraction, and Encapsulation in Java.', icon: 'coffee', color: 'bg-red-500', slug: 'java-oop' },
  { preset: 'node', title: 'Node.js Backend', description: 'Master Event Loop, Asynchronous programming, Express.js, and APIs.', icon: 'server', color: 'bg-green-600', slug: 'nodejs' }
];

async function run() {
  try {
    console.log('Connecting to MongoDB:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const users = await User.find();
    console.log(`Found ${users.length} users in database.`);

    for (const user of users) {
      console.log(`\n========================================`);
      console.log(`Re-seeding Syllabus for User: ${user.email}`);
      console.log(`========================================`);

      for (const p of PRESETS) {
        let tech = await Technology.findOne({
          user: user._id,
          name: { $regex: new RegExp('^' + p.title, 'i') }
        });

        if (tech) {
          console.log(`Found existing ${p.preset} tech: ${tech._id}. Deleting existing modules and topics...`);
          await Topic.deleteMany({ user: user._id, module: { $in: await Module.find({ technology: tech._id }).distinct('_id') } });
          await Module.deleteMany({ technology: tech._id, user: user._id });
        } else {
          tech = await Technology.create({
            user: user._id,
            name: p.title,
            description: p.description,
            icon: p.icon,
            color: p.color,
            slug: p.slug
          });
          console.log(`Created Technology "${p.title}": ${tech._id}`);
        }

        console.log(`Seeding preset "${p.preset}" for "${p.title}"...`);
        await techService.seedPresetSyllabus(user._id.toString(), tech._id.toString(), p.preset);
        console.log(`✅ ${p.preset} seeded successfully.`);
      }
    }

    console.log('\n🎉 ALL SYLLABUSES RE-SEEDED SUCCESSFULLY WITH REAL THEORY!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding syllabus:', err);
    process.exit(1);
  }
}

run();
