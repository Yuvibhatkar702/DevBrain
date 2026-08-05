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
  console.log('Connected to DB');
  const users = await User.find({}, 'email name provider');
  console.log('Users in DB:', users);

  for (const u of users) {
    const techs = await Technology.find({ user: u._id });
    console.log(`User ${u.email} has ${techs.length} technologies:`, techs.map(t => t.name));
  }

  process.exit(0);
}
run();
