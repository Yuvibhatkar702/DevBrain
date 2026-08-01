import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import User from '../models/User.js';
import Technology from '../models/Technology.js';
import Module from '../models/Module.js';
import Topic from '../models/Topic.js';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
if (!process.env.MONGODB_URI) {
  dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/devbrain';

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

async function run() {
  try {
    console.log('Connecting to MongoDB:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const users = await User.find();
    console.log(`Found ${users.length} users in database.`);
    if (users.length === 0) {
      console.error('No users found in database!');
      process.exit(1);
    }

    for (const user of users) {
      console.log(`\nImporting React syllabus for user: ${user.email} (${user._id})`);

      // 1. Find or create React Technology
      let reactTech = await Technology.findOne({ user: user._id, name: { $regex: /^react$/i } });
      if (!reactTech) {
        reactTech = await Technology.create({
          user: user._id,
          name: 'React JS',
          description: 'Comprehensive React JS Syllabus & Core Concepts',
          icon: 'react',
          color: 'bg-cyan-600',
          order: 0,
        });
        console.log(`Created React subject: ${reactTech._id}`);
      } else {
        console.log(`Found existing React subject: ${reactTech._id}`);
      }

      // 2. Iterate phases and topics
      let orderCounter = 0;
      for (const phaseItem of reactSyllabus) {
        let moduleDoc = await Module.findOne({
          user: user._id,
          technology: reactTech._id,
          title: phaseItem.phase
        });

        if (!moduleDoc) {
          const moduleSlug = phaseItem.phase.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          moduleDoc = await Module.create({
            user: user._id,
            technology: reactTech._id,
            title: phaseItem.phase,
            slug: moduleSlug,
            order: orderCounter++,
          });
          console.log(`  + Created Phase: "${phaseItem.phase}"`);
        } else {
          console.log(`  = Phase already exists: "${phaseItem.phase}"`);
        }

        let topicOrder = 0;
        for (const topicTitle of phaseItem.topics) {
          const topicSlug = topicTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const existingTopic = await Topic.findOne({
            user: user._id,
            module: moduleDoc._id,
            title: topicTitle
          });

          if (!existingTopic) {
            await Topic.create({
              user: user._id,
              module: moduleDoc._id,
              title: topicTitle,
              slug: topicSlug,
              content: `<h1>${topicTitle}</h1><p>Notes and theory for <strong>${topicTitle}</strong> inside ${phaseItem.phase}.</p>`,
              order: topicOrder++,
              isCompleted: false,
              codeExamples: [{ name: 'example.tsx', content: `// ${topicTitle} Code Example\nimport React from 'react';\n\nexport default function Example() {\n  return <div>${topicTitle}</div>;\n}` }],
              resources: [`https://react.dev`]
            });
            console.log(`    - Added topic: ${topicTitle}`);
          }
        }
      }
    }

    console.log('\n✅ ALL PHASES & TOPICS IMPORTED SUCCESSFULLY!');
    process.exit(0);
  } catch (err) {
    console.error('Error during import:', err);
    process.exit(1);
  }
}

run();
