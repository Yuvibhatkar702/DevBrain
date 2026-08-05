import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import User from '../models/User.js';
import Technology from '../models/Technology.js';
import Module from '../models/Module.js';
import Topic from '../models/Topic.js';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/devbrain';

async function run() {
  await mongoose.connect(MONGODB_URI);
  const users = await User.find();
  for (const u of users) {
    console.log(`\n=== USER: ${u.email} (${u.name}) ===`);
    const techs = await Technology.find({ user: u._id });
    for (const t of techs) {
      console.log(`\n  Technology: ${t.name} (${t._id})`);
      const modules = await Module.find({ user: u._id, technology: t._id }).sort({ order: 1 });
      for (const m of modules) {
        const topics = await Topic.find({ user: u._id, module: m._id }).sort({ order: 1 });
        console.log(`    Phase: ${m.title} (${topics.length} topics)`);
        topics.slice(0, 3).forEach(tp => {
          console.log(`      - ${tp.title} (content length: ${tp.content?.length || 0})`);
        });
      }
    }
  }
  process.exit(0);
}
run();
