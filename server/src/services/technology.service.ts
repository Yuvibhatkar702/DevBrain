import { AiService } from './ai.service';
import { TechnologyRepository } from '../repositories/technology.repository';
import { ApiError } from '../utils/ApiError';
import Module from '../models/Module.js';
import Topic from '../models/Topic.js';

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

  async getFullSubjectData(userId: string, id: string) {
    const tech: any = await this.findById(userId, id);
    const modules = await Module.find({ technology: id, user: userId }).sort({ order: 1 }).lean();
    const moduleIds = modules.map((m: any) => m._id);
    const topics = await Topic.find({ module: { $in: moduleIds }, user: userId }).sort({ order: 1 }).lean();

    const moduleMap = new Map();
    modules.forEach((m: any) => moduleMap.set(m._id.toString(), m.title));

    const mappedTopics = topics.map((t: any) => ({
      id: t._id,
      phase: moduleMap.get(t.module.toString()) || 'General Topics',
      moduleId: t.module,
      title: t.title,
      completed: t.isCompleted,
      notes: t.content,
      codeFiles: t.codeExamples,
      references: t.resources
    }));

    return {
      id: tech._id,
      name: tech.name,
      color: tech.color || 'bg-indigo-600',
      iconType: tech.icon || 'folder',
      phases: modules.map((m: any) => ({ id: m._id, name: m.title })),
      topics: mappedTopics
    };
  }

  async create(userId: string, data: any) {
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
    const modules = await Module.find({ technology: id });
    const moduleIds = modules.map(m => m._id);
    await Topic.deleteMany({ module: { $in: moduleIds } });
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

  async seedPresetSyllabus(userId: string, id: string, presetType: string) {
    const tech: any = await this.findById(userId, id);

    let syllabusData: { module: string; topics: string[] }[] = [];

    // Call Mistral AI to dynamically generate the syllabus
    try {
      syllabusData = await AiService.generateSyllabus(tech.name);
    } catch (err) {
      console.error("AI Generation failed:", err);
      throw new ApiError(500, "Failed to generate syllabus with AI");
    }

    let languageExt = 'js';

    function generateContent(topicTitle: string, moduleTitle: string) {
      const cleanTitle = topicTitle.trim();

      let codeSnippet = `// Auto-generated Code Example for: ${cleanTitle}\nexport function runExample() {\n  console.log("Learning ${cleanTitle}...");\n}`;

      let comparisonTable = '';
      if (cleanTitle.toLowerCase().includes(' vs ') || cleanTitle.toLowerCase().includes('difference')) {
        const parts = cleanTitle.split(/ vs /i);
        const termA = parts[0] ? parts[0].trim() : 'Concept A';
        const termB = parts[1] ? parts[1].trim() : 'Concept B';
        comparisonTable = `
          <h3>📊 Comparison: ${termA} vs ${termB}</h3>
          <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%; margin: 16px 0;">
            <thead><tr style="background-color: rgba(255,255,255,0.08); text-align: left;"><th>Criteria</th><th>${termA}</th><th>${termB}</th></tr></thead>
            <tbody><tr><td><strong>Use Case</strong></td><td>Specific implementation</td><td>Alternative approach</td></tr></tbody>
          </table>
        `;
      }

      return {
        notes: `
          <h2>⚡ ${cleanTitle} — Core Concepts</h2>
          <p>This section automatically covers <strong>${cleanTitle}</strong> inside <em>${moduleTitle}</em>.</p>
          ${comparisonTable}
          <h3>🎯 Key Takeaways</h3>
          <ul>
            <li><strong>Core Concept:</strong> <code>${cleanTitle}</code> is a critical topic automatically generated by Mistral AI.</li>
            <li><strong>Action:</strong> You can edit these notes directly to add your own findings and code!</li>
          </ul>
        `,
        codeFiles: [{ name: `${cleanTitle.replace(/[^a-zA-Z0-9]/g, '')}.${languageExt}`, content: codeSnippet }],
        resources: ['https://developer.mozilla.org/en-US/']
      };
    }

    let moduleOrder = 0;
    for (const modItem of syllabusData) {
      let moduleDoc = await Module.findOne({
        user: userId,
        technology: tech._id,
        title: modItem.module
      });

      if (!moduleDoc) {
        const moduleSlug = modItem.module.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        moduleDoc = await Module.create({
          user: userId,
          technology: tech._id,
          title: modItem.module,
          slug: moduleSlug,
          order: moduleOrder++,
        });
      }

      let topicOrder = 0;
      for (const topicTitle of modItem.topics) {
        const topicSlug = topicTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const existingTopic = await Topic.findOne({
          user: userId,
          module: moduleDoc._id,
          title: topicTitle
        });

        if (!existingTopic) {
          const contentData = generateContent(topicTitle, modItem.module);
          await Topic.create({
            user: userId,
            module: moduleDoc._id,
            title: topicTitle,
            slug: topicSlug,
            content: contentData.notes,
            order: topicOrder++,
            isCompleted: false,
            codeExamples: contentData.codeFiles as any,
            resources: contentData.resources
          });
        }
      }
    }

    return { message: `AI syllabus imported successfully for ${tech.name}!` };
  }
}