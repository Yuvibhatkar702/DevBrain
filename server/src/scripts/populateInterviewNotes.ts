import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import User from '../models/User.js';
import Technology from '../models/Technology.js';
import Module from '../models/Module.js';
import Topic from '../models/Topic.js';
import { topicNotesMap } from '../services/syllabusNotesGenerator.js';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/devbrain';

function generateGenericInterviewNotes(topicTitle: string, phaseName: string) {
  const cleanTitle = topicTitle.trim();
  return {
    notes: `
      <h2>⚡ ${cleanTitle} — Core Concepts & Interview Guide</h2>
      <p>This section covers <strong>${cleanTitle}</strong> inside <em>${phaseName}</em> for building production React applications.</p>

      <h3>🎯 Key Interview Takeaways</h3>
      <ul>
        <li><strong>Definition:</strong> <code>${cleanTitle}</code> is an essential concept in React for building predictable and scalable user interfaces.</li>
        <li><strong>Primary Benefit:</strong> Helps organize code logic cleanly, prevents unexpected bugs, and optimizes rendering behavior.</li>
        <li><strong>Best Practice:</strong> Keep state and side effects predictable and follow React's unidirectional data flow principles.</li>
      </ul>

      <h3>💡 Real-world Analogy</h3>
      <p>Think of <strong>${cleanTitle}</strong> like a well-structured blueprint: It ensures that every UI component knows exactly what data it needs, when to update, and how to communicate with the rest of the application.</p>

      <h3>⚡ How It Works Under the Hood</h3>
      <p>React compares changes in virtual DOM nodes during render passes. When working with <code>${cleanTitle}</code>, React ensures minimal direct DOM mutations, preserving 60 FPS performance.</p>

      <h3>🔥 Common Tricky Interview Questions</h3>
      <p><strong>Q1: Why is ${cleanTitle} important in modern React?</strong><br/>
      <em>Answer:</em> It ensures clean separation of concerns, improves component reusability, and integrates smoothly with React 18's concurrent rendering engine.</p>
      
      <p><strong>Q2: What is the most common mistake developers make with ${cleanTitle}?</strong><br/>
      <em>Answer:</em> Direct mutation or missing dependency arrays/key props, which can lead to stale state closures or infinite re-render loops.</p>
    `,
    codeFiles: [{
      name: `${cleanTitle.replace(/[^a-zA-Z0-9]/g, '')}Example.tsx`,
      content: `import React from 'react';

// Example component demonstrating ${cleanTitle}
export default function ${cleanTitle.replace(/[^a-zA-Z0-9]/g, '')}Demo() {
  return (
    <div className="p-4 border rounded-xl bg-card">
      <h3 className="text-lg font-bold">${cleanTitle} Demo</h3>
      <p className="text-sm text-muted-foreground">
        Demonstrating ${cleanTitle} inside ${phaseName}.
      </p>
    </div>
  );
}`
    }],
    resources: [
      `https://react.dev/learn`,
      `https://developer.mozilla.org/en-US/docs/Web/JavaScript`
    ]
  };
}

async function run() {
  try {
    console.log('Connecting to MongoDB:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const users = await User.find();
    console.log(`Found ${users.length} users in database.`);

    for (const user of users) {
      console.log(`\n========================================`);
      console.log(`Processing user: ${user.email} (${user.name})`);
      console.log(`========================================`);

      const techs = await Technology.find({ user: user._id });
      for (const tech of techs) {
        console.log(`\n  Technology: ${tech.name}`);
        const modules = await Module.find({ user: user._id, technology: tech._id }).sort({ order: 1 });

        let updatedCount = 0;
        let preservedCount = 0;

        for (let mIdx = 0; mIdx < modules.length; mIdx++) {
          const moduleDoc = modules[mIdx];
          const topics = await Topic.find({ user: user._id, module: moduleDoc._id }).sort({ order: 1 });

          for (const topic of topics) {
            const hasCustomUserNotes = topic.content && topic.content.length > 350 && !topic.content.includes('Notes and theory for');

            // If user wrote custom notes in first 2 phases, preserve them!
            if (mIdx < 2 && hasCustomUserNotes) {
              preservedCount++;
              console.log(`    [PRESERVED USER NOTES] Phase ${mIdx + 1} (${moduleDoc.title}) -> Topic: "${topic.title}"`);
              continue;
            }

            // Generate rich interview notes & code
            const slugKey = topic.slug || '';
            const payload = topicNotesMap[slugKey] || generateGenericInterviewNotes(topic.title, moduleDoc.title);

            topic.content = payload.notes;
            topic.codeExamples = payload.codeFiles as any;
            topic.resources = payload.resources;

            await topic.save();
            updatedCount++;
            console.log(`    [UPDATED INTERVIEW NOTES] Phase ${mIdx + 1} (${moduleDoc.title}) -> Topic: "${topic.title}"`);
          }
        }

        console.log(`\n  Summary for ${tech.name}: ${updatedCount} topics populated with Interview Notes & Code (${preservedCount} preserved).`);
      }
    }

    console.log('\n✅ ALL INTERVIEW NOTES & CODE EXAMPLES GENERATED SUCCESSFULLY!');
    process.exit(0);
  } catch (err) {
    console.error('Error during generation:', err);
    process.exit(1);
  }
}

run();
