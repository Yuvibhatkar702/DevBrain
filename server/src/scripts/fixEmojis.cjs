const mongoose = require('mongoose');
require('dotenv').config();

async function fix() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/devbrain');
  const Module = mongoose.model('Module', new mongoose.Schema({ title: String }));
  
  const m1 = await Module.updateMany({ title: /VVIP React Interview Concepts/ }, { $set: { title: 'PHASE 1: \uD83C\uDFC6 VVIP React Interview Concepts' } });
  const m2 = await Module.updateMany({ title: /React Interview Traps/ }, { $set: { title: 'PHASE 2: \uD83D\uDD25 React Interview Traps' } });
  const m3 = await Module.updateMany({ title: /React Coding Interview/ }, { $set: { title: 'PHASE 3: \uD83D\uDCBB React Coding Interview' } });
  
  console.log('Fixed Modules successfully:', m1.modifiedCount, m2.modifiedCount, m3.modifiedCount);
  process.exit(0);
}
fix();
