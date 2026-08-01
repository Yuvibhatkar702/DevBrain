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

  async seedSyllabus(userId: string, id: string) {
    const tech: any = await this.findById(userId, id);

    const reactSyllabus = [
      {
        phase: 'React Fundamentals',
        topics: [
          'What is React?',
          'Features of React',
          'Advantages & Disadvantages',
          'React Architecture',
          'Virtual DOM',
          'Real DOM vs Virtual DOM',
          'Single Page Applications (SPA)',
          'Setting up React (Vite / Create React App)'
        ]
      },
      {
        phase: 'JSX (JavaScript XML)',
        topics: [
          'JSX Syntax',
          'Expressions in JSX',
          'Embedding JavaScript',
          'JSX Rules',
          'Fragments',
          'Conditional Rendering in JSX'
        ]
      },
      {
        phase: 'Components',
        topics: [
          'Functional Components',
          'Creating Components',
          'Reusable Components',
          'Nested Components',
          'Class Components (Legacy)',
          'State in Components',
          'Lifecycle Methods'
        ]
      },
      {
        phase: 'Props',
        topics: [
          'Passing Props',
          'Default Props',
          'Children Props',
          'Props Destructuring',
          'Prop Drilling'
        ]
      },
      {
        phase: 'State',
        topics: [
          'What is State?',
          'Updating State',
          'State vs Props',
          'Local State',
          'Complex State Objects'
        ]
      },
      {
        phase: 'Event Handling',
        topics: [
          'Click Events',
          'Form Events',
          'Keyboard Events',
          'Mouse Events',
          'Synthetic Events',
          'Event Binding'
        ]
      },
      {
        phase: 'Conditional Rendering',
        topics: [
          'if-else Statements',
          'Ternary Operator',
          'Logical AND (&&)',
          'Switch Statement',
          'Returning null'
        ]
      },
      {
        phase: 'Lists and Keys',
        topics: [
          'Rendering Lists',
          'map() Method',
          'Unique Keys',
          'Dynamic Lists'
        ]
      },
      {
        phase: 'Forms',
        topics: [
          'Controlled Components',
          'Uncontrolled Components',
          'Input Handling',
          'Validation',
          'Form Submission'
        ]
      },
      {
        phase: 'useState Hook',
        topics: [
          'Initial State',
          'Updating State',
          'Functional Updates'
        ]
      },
      {
        phase: 'useEffect Hook',
        topics: [
          'Side Effects',
          'Dependency Array',
          'Cleanup Function',
          'API Calls'
        ]
      },
      {
        phase: 'useContext Hook',
        topics: [
          'Creating Context',
          'Provider',
          'Consumer',
          'Avoiding Prop Drilling'
        ]
      },
      {
        phase: 'useRef Hook',
        topics: [
          'DOM Access',
          'Persisting Values',
          'Focus Management'
        ]
      },
      {
        phase: 'useMemo Hook',
        topics: [
          'Memoization',
          'Performance Optimization'
        ]
      },
      {
        phase: 'useCallback Hook',
        topics: [
          'Function Memoization',
          'Prevent Re-rendering'
        ]
      },
      {
        phase: 'useReducer Hook',
        topics: [
          'Reducers',
          'Dispatch Action',
          'Complex State Management'
        ]
      },
      {
        phase: 'useLayoutEffect Hook',
        topics: [
          'DOM Manipulation',
          'Difference from useEffect'
        ]
      },
      {
        phase: 'useImperativeHandle Hook',
        topics: [
          'Custom Ref Methods'
        ]
      },
      {
        phase: 'useTransition Hook',
        topics: [
          'Concurrent UI',
          'Non-blocking Updates'
        ]
      },
      {
        phase: 'useDeferredValue Hook',
        topics: [
          'Optimizing Search',
          'Performance Tweaks'
        ]
      },
      {
        phase: 'Custom Hooks',
        topics: [
          'Creating Custom Hooks',
          'Reusability',
          'Best Practices'
        ]
      },
      {
        phase: 'Component Lifecycle',
        topics: [
          'Mounting Phase',
          'Updating Phase',
          'Unmounting Phase',
          'Cleanup Strategies'
        ]
      },
      {
        phase: 'Styling in React',
        topics: [
          'CSS Files & Inline CSS',
          'CSS Modules',
          'Tailwind CSS',
          'Styled Components & Emotion',
          'Bootstrap & Material UI'
        ]
      },
      {
        phase: 'React Router',
        topics: [
          'BrowserRouter, Routes & Route',
          'Link & NavLink',
          'useNavigate Hook',
          'Route Parameters',
          'Nested Routes',
          'Protected Routes',
          'Lazy Loading Routes'
        ]
      },
      {
        phase: 'State Management (Redux & Others)',
        topics: [
          'Context API Overview',
          'Redux Store, Reducer, Actions & Dispatch',
          'Redux Middleware',
          'Redux Toolkit (configureStore, createSlice, createAsyncThunk)',
          'Zustand, MobX, Recoil & Jotai'
        ]
      },
      {
        phase: 'API Integration',
        topics: [
          'Fetch API vs Axios',
          'Async/Await & REST API Integration',
          'GraphQL Basics',
          'Error Handling & Loading States'
        ]
      },
      {
        phase: 'Performance Optimization',
        topics: [
          'React.memo',
          'useMemo & useCallback',
          'Code Splitting & Lazy Loading',
          'Suspense',
          'Virtualization & Image Optimization'
        ]
      },
      {
        phase: 'Error Handling',
        topics: [
          'Error Boundaries',
          'Try-Catch Blocks',
          'Fallback UI'
        ]
      },
      {
        phase: 'Authentication',
        topics: [
          'JWT Authentication',
          'OAuth Flow',
          'Login / Logout Flow',
          'Protected Routes',
          'Token Storage & Refresh Tokens'
        ]
      },
      {
        phase: 'Advanced React',
        topics: [
          'Higher Order Components (HOC)',
          'Render Props & Compound Components',
          'Portals',
          'Refs & Forward Ref',
          'Strict Mode',
          'Concurrent Rendering & Suspense'
        ]
      },
      {
        phase: 'React Testing',
        topics: [
          'Jest & React Testing Library',
          'Unit Testing & Integration Testing',
          'Snapshot Testing',
          'Mock Functions'
        ]
      }
    ];

    let orderCounter = 0;
    for (const phaseItem of reactSyllabus) {
      let moduleDoc = await Module.findOne({
        user: userId,
        technology: tech._id,
        title: phaseItem.phase
      });

      if (!moduleDoc) {
        const moduleSlug = phaseItem.phase.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        moduleDoc = await Module.create({
          user: userId,
          technology: tech._id,
          title: phaseItem.phase,
          slug: moduleSlug,
          order: orderCounter++,
        });
      }

      let topicOrder = 0;
      for (const topicTitle of phaseItem.topics) {
        const topicSlug = topicTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const existingTopic = await Topic.findOne({
          user: userId,
          module: moduleDoc._id,
          title: topicTitle
        });

        if (!existingTopic) {
          await Topic.create({
            user: userId,
            module: moduleDoc._id,
            title: topicTitle,
            slug: topicSlug,
            content: `<h1>${topicTitle}</h1><p>Notes and theory for <strong>${topicTitle}</strong> inside ${phaseItem.phase}.</p>`,
            order: topicOrder++,
            isCompleted: false,
            codeExamples: [{ name: 'example.tsx', content: `// ${topicTitle} Code Example\nimport React from 'react';\n\nexport default function Example() {\n  return <div>${topicTitle}</div>;\n}` }],
            resources: [`https://react.dev`]
          });
        }
      }
    }

    return { message: 'Syllabus imported successfully' };
  }
}
