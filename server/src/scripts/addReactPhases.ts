import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import Technology from '../models/Technology.js';
import Module from '../models/Module.js';
import Topic from '../models/Topic.js';
import User from '../models/User.js';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/devbrain';

const PHASES = [
  {
    title: 'PHASE 1: ?? VVIP React Interview Concepts',
    description: 'Concepts that interviewers use to distinguish a React beginner from someone who understands React deeply.',
    topics: [
      // React Core
      'What is React?',
      'Why React?',
      'Component-Based Architecture',
      'Declarative vs Imperative UI',
      'Virtual DOM',
      'Reconciliation',
      'React Fiber',
      'Render Phase vs Commit Phase',
      'React Rendering Process',
      // Components & Props
      'Props',
      'State',
      'Props vs State',
      'Controlled vs Uncontrolled Components',
      'Component Composition',
      'children Prop',
      'Lifting State Up',
      // Hooks
      'useState',
      'Functional State Updates',
      'useEffect',
      'Effect Dependencies',
      'Effect Cleanup',
      'useRef',
      'useContext',
      'useReducer',
      'useMemo',
      'useCallback',
      'Custom Hooks',
      'Rules of Hooks',
      // Rendering
      'Why Does a Component Re-render?',
      'Parent vs Child Re-render',
      'Keys',
      'Reconciliation with Keys',
      'State Preservation',
      'State Reset',
      'StrictMode',
      // Performance
      'React.memo',
      'useMemo vs useCallback',
      'Memoization',
      'Code Splitting',
      'Lazy Loading',
      'Suspense',
      'Large List Optimization',
      'Virtualization',
      // State Management
      'Context API',
      'Context vs Redux',
      'Redux Fundamentals',
      'Redux Toolkit',
      'Global vs Local State',
      'Server State vs Client State',
      // Advanced
      'Error Boundaries',
      'Portals',
      'Higher-Order Components',
      'Render Props',
      'Compound Components',
      'Custom Hooks Pattern',
      'Composition Pattern',
      'Lazy Components',
      'Concurrent Rendering',
      'Server Components'
    ]
  },
  {
    title: 'PHASE 2: ?? React Interview Traps',
    description: 'Crucial traps, edge cases, and anti-patterns asked in React interviews.',
    topics: [
      'State Updates Are Asynchronous/Batched',
      'Stale State',
      'Stale Closures',
      'Missing key in Lists',
      'Why Array Index as key Can Be Problematic',
      'useEffect Dependency Mistakes',
      'Infinite useEffect Loop',
      'Missing Cleanup in useEffect',
      'Object/Array Dependency in useEffect',
      'useEffect vs useLayoutEffect',
      'useMemo Misuse',
      'useCallback Misuse',
      'Memoizing Everything',
      'React.memo Misuse',
      'Prop Drilling',
      'Mutating State Directly',
      'State vs Props',
      'Controlled vs Uncontrolled Components',
      'Conditional Rendering Traps',
      'Component Re-render Triggers',
      'Parent Re-render ? Child Re-render',
      'useRef Does Not Trigger Re-render',
      'useState Functional Update',
      'Context Re-render Trap',
      'StrictMode Double Rendering in Development',
      'key Prop and Component State Reset',
      'Derived State Anti-pattern',
      'Incorrect Effect Usage',
      'Event Handler vs Function Call',
      'children Prop Traps'
    ]
  },
  {
    title: 'PHASE 3: ?? React Coding Interview',
    description: 'Actual machine coding and implementation questions for frontend interviews.',
    topics: [
      // Components
      'Build Counter',
      'Build Todo App',
      'Build Search Filter',
      'Build Tabs',
      'Build Accordion',
      'Build Modal',
      'Build Dropdown',
      'Build Pagination',
      'Build Stopwatch',
      'Build Digital Clock',
      // Hooks
      'Implement useToggle',
      'Implement useFetch',
      'Implement useLocalStorage',
      'Implement useDebounce',
      'Implement usePrevious',
      'Implement useClickOutside',
      'Implement useWindowSize',
      'Implement useInterval',
      'Implement useOnScreen',
      'Implement Custom useForm',
      // Performance
      'Optimize a Re-rendering Component',
      'Use React.memo',
      'Use useMemo',
      'Use useCallback',
      'Fix an Infinite useEffect Loop',
      'Optimize Large List Rendering',
      // Practical
      'API Search with Debouncing',
      'Pagination + API',
      'Infinite Scroll',
      'Form Validation',
      'Login/Register Flow',
      'Protected Route',
      'Theme Switcher',
      'Shopping Cart',
      'Real-Time Data UI'
    ]
  }
];

const generateNotes = (topicName: string, phaseTitle: string): string => {
  return `<h2>? ${topicName} — Core Concepts &amp; Interview Guide</h2>
<p>This section covers <strong>${topicName}</strong> inside <em>${phaseTitle}</em> for mastering core engineering and interview preparation.</p>
<h3>?? Key Takeaways</h3>
<ul>
  <li><strong>Core Concept:</strong> <code>${topicName}</code> is a critical topic frequently evaluated in technical interviews and real-world system design.</li>
  <li><strong>Primary Benefit:</strong> Provides clean architectural patterns, optimizes resource utilization, and prevents system bottlenecks.</li>
  <li><strong>Best Practice:</strong> Always write self-documenting code, strictly enforce modular boundaries, and handle edge cases gracefully.</li>
</ul>
<h3>?? Real-World Analogy</h3>
<p>Think of <strong>${topicName}</strong> like a standardized blueprint in industrial manufacturing: It defines exact operational rules, clear interfaces, and predictable behavior across execution threads.</p>
<h3>? How It Works Under The Hood</h3>
<p>The underlying system kernel / runtime engine manages memory allocation, stack execution frames, and registers for <code>${topicName}</code> with optimized low-level instructions.</p>
<h3>?? Common Tricky Interview Questions</h3>
<p><strong>Q1: What is the main purpose of ${topicName}?</strong><br/>
<em>Answer:</em> It guarantees predictable, deterministic behavior and clean separation of concerns within complex software architectures.</p>
<p><strong>Q2: What is a common pitfall or misconception regarding ${topicName}?</strong><br/>
<em>Answer:</em> Misunderstanding execution context boundaries or failing to release allocated system resources properly.</p>`;
};

async function run() {
  try {
    console.log('Connecting to MongoDB:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const users = await User.find();
    console.log(`Found ${users.length} user(s).`);

    for (const user of users) {
      console.log(`\nProcessing user: ${user.email}`);

      // Find or create React subject
      let reactTech = await Technology.findOne({
        user: user._id,
        name: { $regex: /^react/i }
      });

      if (!reactTech) {
        reactTech = await Technology.create({
          user: user._id,
          name: 'React.js',
          description: 'Modern React Roadmap — VVIP Concepts, Interview Traps, and Machine Coding Challenges.',
          icon: 'react',
          color: '#06b6d4',
          slug: 'react-js'
        });
        console.log(`Created React technology for user: ${reactTech._id}`);
      } else {
        console.log(`Found existing React technology: ${reactTech._id}`);
      }

      // Add each phase
      for (let pIdx = 0; pIdx < PHASES.length; pIdx++) {
        const phaseInfo = PHASES[pIdx];

        // Check if module exists or create it
        let mod = await Module.findOne({
          user: user._id,
          technology: reactTech._id,
          title: phaseInfo.title
        });

        if (!mod) {
          mod = await Module.create({
            user: user._id,
            technology: reactTech._id,
            title: phaseInfo.title,
            description: phaseInfo.description,
            order: 100 + pIdx
          });
          console.log(`Created module "${phaseInfo.title}"`);
        } else {
          console.log(`Module "${phaseInfo.title}" already exists (${mod._id})`);
        }

        // Insert topics
        for (let tIdx = 0; tIdx < phaseInfo.topics.length; tIdx++) {
          const topicTitle = phaseInfo.topics[tIdx];

          const existingTopic = await Topic.findOne({
            user: user._id,
            module: mod._id,
            title: topicTitle
          });

          if (!existingTopic) {
            await Topic.create({
              user: user._id,
              module: mod._id,
              title: topicTitle,
              content: generateNotes(topicTitle, phaseInfo.title),
              codeExamples: [
                {
                  name: `${topicTitle.replace(/[^a-zA-Z0-9]/g, '')}.jsx`,
                  content: `// ${topicTitle} — Implementation & Example\nimport React, { useState, useEffect } from 'react';\n\nexport default function Example() {\n  return (\n    <div>\n      <h3>${topicTitle}</h3>\n      <p>Mastering React concepts & machine coding.</p>\n    </div>\n  );\n}\n`
                }
              ],
              resources: [
                'https://react.dev/reference/react',
                'https://github.com/facebook/react'
              ],
              order: tIdx + 1,
              isCompleted: false
            });
            console.log(`  + Added topic: ${topicTitle}`);
          }
        }
      }
    }

    console.log('\n?? ALL REACT PHASES & TOPICS ADDED SUCCESSFULLY!');
    process.exit(0);
  } catch (err) {
    console.error('Error adding React phases:', err);
    process.exit(1);
  }
}

run();
