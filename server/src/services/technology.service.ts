import { TechnologyRepository } from '../repositories/technology.repository';
import { ApiError } from '../utils/ApiError';
import Module from '../models/Module.js';
import Topic from '../models/Topic.js';
import { topicNotesMap } from './syllabusNotesGenerator.js';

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

export class TechnologyService {
  private repo = new TechnologyRepository();

  async findAll(userId: string, filters: any, pagination: any) {
    const technologies = await this.repo.findAll(userId, filters, pagination);

    const result = await Promise.all(
      technologies.map(async (tech: any) => {
        const techObj = tech.toObject ? tech.toObject() : tech;
        const modules = await Module.find({ technology: tech._id });
        const moduleIds = modules.map((m) => m._id);

        const totalTopics = await Topic.countDocuments({ module: { $in: moduleIds } });
        const completedTopics = await Topic.countDocuments({ module: { $in: moduleIds }, isCompleted: true });
        const progress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

        return {
          ...techObj,
          totalTopics,
          completedTopics,
          progress,
        };
      })
    );

    return result;
  }
  async findById(userId: string, id: string) {
    const tech = await this.repo.findById(id);
    if (!tech || tech.user.toString() !== userId.toString()) throw new ApiError(404, 'Technology not found');
    return tech;
  }
  async create(userId: string, data: any) {
    // Generate slug
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return this.repo.create({ ...data, user: userId, slug });
  }
  async update(userId: string, id: string, data: any) {
    const tech = await this.findById(userId, id);
    if (data.name) {
      data.slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }
    return this.repo.update(id, data);
  }
  async delete(userId: string, id: string) {
    await this.findById(userId, id);
    
    // Find all modules for this technology
    const modules = await Module.find({ technology: id });
    const moduleIds = modules.map(m => m._id);
    
    // Delete all topics belonging to those modules
    await Topic.deleteMany({ module: { $in: moduleIds } });
    
    // Delete modules
    await Module.deleteMany({ technology: id });
    
    return this.repo.delete(id);
  }
  async toggleFavorite(userId: string, id: string) {
    const tech: any = await this.findById(userId, id);
    return this.repo.update(id, { isFavorite: !tech.isFavorite });
  }
  async reorder(userId: string, id: string, order: number) {
    await this.findById(userId, id);
    return this.repo.reorder(id, order);
  }

  async populateAllNotes(userId: string, id: string) {
    const tech: any = await this.findById(userId, id);
    const modules = await Module.find({ user: userId, technology: tech._id }).sort({ order: 1 });

    let updatedCount = 0;
    for (let mIdx = 0; mIdx < modules.length; mIdx++) {
      const moduleDoc = modules[mIdx];
      const topics = await Topic.find({ user: userId, module: moduleDoc._id }).sort({ order: 1 });

      for (const topic of topics) {
        const hasCustomUserNotes = topic.content && topic.content.length > 350 && !topic.content.includes('Notes and theory for');
        if (mIdx < 2 && hasCustomUserNotes) {
          continue;
        }

        const slugKey = topic.slug || '';
        const payload = topicNotesMap[slugKey] || generateGenericInterviewNotes(topic.title, moduleDoc.title);

        topic.content = payload.notes;
        topic.codeExamples = payload.codeFiles as any;
        topic.resources = payload.resources;
        await topic.save();
        updatedCount++;
      }
    }
    return { updatedCount, message: `Successfully populated ${updatedCount} topics with Interview Notes & Code!` };
  }
}
