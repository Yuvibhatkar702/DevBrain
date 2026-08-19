import User from '../models/User.js';
import Technology from '../models/Technology.js';
import Module from '../models/Module.js';
import Topic from '../models/Topic.js';
import { REACT_PHASES_DATA } from '../data/reactPhasesData.js';
import { logger } from './logger.js';

export async function seedReactForUser(userId: string) {
  try {
    // Find or create React Technology
    let reactTech = await Technology.findOne({
      user: userId,
      name: { $regex: /^React/i }
    });

    if (!reactTech) {
      reactTech = await Technology.create({
        user: userId,
        name: 'React',
        description: 'Complete React mastery from Core Internals to Coding & Traps.',
        icon: 'atom',
        color: 'bg-cyan-500',
        slug: 'react',
        order: 1
      });
      logger.info(`Created React technology for user ${userId}`);
    }

    // Check if topics already exist
    const existingModules = await Module.find({ technology: reactTech._id, user: userId });
    const moduleIds = existingModules.map(m => m._id);
    const topicCount = await Topic.countDocuments({ module: { $in: moduleIds }, user: userId });

    // If already has all topics, skip
    if (topicCount >= 120 && existingModules.length >= 3) {
      return;
    }

    logger.info(`Seeding 3 React Phases (124 topics) for user ${userId}...`);

    // Clean up outdated/empty modules if count is incomplete
    if (topicCount < 120) {
      await Topic.deleteMany({ module: { $in: moduleIds }, user: userId });
      await Module.deleteMany({ technology: reactTech._id, user: userId });
    }

    for (const phase of REACT_PHASES_DATA) {
      const slug = phase.phaseTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const createdModule = await Module.create({
        technology: reactTech._id,
        user: userId,
        title: phase.phaseTitle,
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        order: phase.order
      });

      const topicsToInsert = phase.topics.map((topicTitle, index) => {
        const topicSlug = topicTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        return {
          module: createdModule._id,
          user: userId,
          title: topicTitle,
          slug: `${topicSlug}-${index + 1}`,
          order: index + 1,
          isCompleted: false,
          content: `<h2>${topicTitle}</h2><p>In-depth notes, theory, and mental models for <strong>${topicTitle}</strong> in React.</p><p>Use DEVI AI Tutor for interactive Q&A and code walkthroughs!</p>`,
          codeExamples: [
            {
              name: 'Example.tsx',
              content: `import React, { useState } from 'react';\n\n// ${topicTitle} Demo\nexport default function Demo() {\n  return (\n    <div className="p-4 rounded-xl border border-slate-700 bg-slate-900 text-white">\n      <h2 className="text-xl font-bold">${topicTitle}</h2>\n      <p className="text-sm text-slate-400 mt-2">Interactive implementation example.</p>\n    </div>\n  );\n}`
            }
          ]
        };
      });

      await Topic.insertMany(topicsToInsert);
    }

    logger.info(`Successfully seeded 124 React topics across 3 phases for user ${userId}`);
  } catch (error: any) {
    logger.error(`Failed to auto-seed React for user ${userId}: ${error.message}`);
  }
}

export async function autoSeedAllUsers() {
  try {
    const users = await User.find().select('_id email');
    logger.info(`Running auto-seed check for ${users.length} users...`);
    for (const user of users) {
      await seedReactForUser(user._id.toString());
    }
  } catch (error: any) {
    logger.error(`Error in autoSeedAllUsers: ${error.message}`);
  }
}
