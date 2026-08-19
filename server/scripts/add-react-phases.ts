
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

import User from "../src/models/User.ts";
import Technology from "../src/models/Technology.ts";
import Module from "../src/models/Module.ts";
import Topic from "../src/models/Topic.ts";

const newPhases = [
  {
    title: "PHASE 15: 🔥 React Interview Traps",
    topics: [
      "State Updates Are Asynchronous/Batched",
      "Stale State",
      "⭐ Stale Closures",
      "⭐ Missing key in Lists",
      "Why Array Index as key Can Be Problematic",
      "⭐ useEffect Dependency Mistakes",
      "Infinite useEffect Loop",
      "Missing Cleanup in useEffect",
      "Object/Array Dependency in useEffect",
      "useEffect vs useLayoutEffect",
      "⭐ useMemo Misuse",
      "⭐ useCallback Misuse",
      "Memoizing Everything",
      "⭐ React.memo Misuse",
      "Prop Drilling",
      "⭐ Mutating State Directly",
      "State vs Props",
      "Controlled vs Uncontrolled Components",
      "Conditional Rendering Traps",
      "⭐ Component Re-render Triggers",
      "Parent Re-render → Child Re-render",
      "useRef Does Not Trigger Re-render",
      "useState Functional Update",
      "Context Re-render Trap",
      "⭐ StrictMode Double Rendering in Development",
      "⭐ key Prop and Component State Reset",
      "Derived State Anti-pattern",
      "Incorrect Effect Usage",
      "Event Handler vs Function Call",
      "children Prop Traps"
    ]
  },
  {
    title: "PHASE 16: 💻 React Coding Interview",
    topics: [
      "Build Counter",
      "Build Todo App",
      "Build Search Filter",
      "Build Tabs",
      "Build Accordion",
      "Build Modal",
      "Build Dropdown",
      "Build Pagination",
      "Build Stopwatch",
      "Build Digital Clock",
      "Implement useToggle",
      "Implement useFetch",
      "Implement useLocalStorage",
      "Implement useDebounce",
      "Implement usePrevious",
      "Implement useClickOutside",
      "Implement useWindowSize",
      "Implement useInterval",
      "Implement useOnScreen",
      "Implement Custom useForm",
      "Optimize a Re-rendering Component",
      "Use React.memo",
      "Use useMemo",
      "Use useCallback",
      "Fix an Infinite useEffect Loop",
      "Optimize Large List Rendering",
      "API Search with Debouncing",
      "Pagination + API",
      "Infinite Scroll",
      "Form Validation",
      "Login/Register Flow",
      "Protected Route",
      "Theme Switcher",
      "Shopping Cart",
      "Real-Time Data UI"
    ]
  },
  {
    title: "PHASE 17: 🏆 VVIP React Interview Concepts",
    topics: [
      "What is React?",
      "Why React?",
      "Component-Based Architecture",
      "Declarative vs Imperative UI",
      "Virtual DOM",
      "Reconciliation",
      "React Fiber",
      "Render Phase vs Commit Phase",
      "React Rendering Process",
      "Props",
      "State",
      "Props vs State",
      "Controlled vs Uncontrolled Components",
      "Component Composition",
      "children Prop",
      "Lifting State Up",
      "useState",
      "Functional State Updates",
      "useEffect",
      "Effect Dependencies",
      "Effect Cleanup",
      "useRef",
      "useContext",
      "useReducer",
      "useMemo",
      "useCallback",
      "Custom Hooks",
      "Rules of Hooks",
      "Why Does a Component Re-render?",
      "Parent vs Child Re-render",
      "Keys",
      "Reconciliation with Keys",
      "State Preservation",
      "State Reset",
      "StrictMode",
      "React.memo",
      "useMemo vs useCallback",
      "Memoization",
      "Code Splitting",
      "Lazy Loading",
      "Suspense",
      "Large List Optimization",
      "Virtualization",
      "Context API",
      "Context vs Redux",
      "Redux Fundamentals",
      "Redux Toolkit",
      "Global vs Local State",
      "Server State vs Client State",
      "Error Boundaries",
      "Portals",
      "Higher-Order Components",
      "Render Props",
      "Compound Components",
      "Custom Hooks Pattern",
      "Composition Pattern",
      "Lazy Components",
      "Concurrent Rendering",
      "Server Components"
    ]
  }
];

async function seed() {
  try {
    if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI not found");
    await mongoose.connect(process.env.MONGODB_URI);
    const user = await User.findOne();
    const reactTech = await Technology.findOne({ user: user._id, name: { $regex: /react/i } });
    
    // Cleanup any partially added modules from these phases to ensure idempotency
    const existingModules = await Module.find({ technology: reactTech._id, title: { $in: newPhases.map(p => p.title) } });
    for (const m of existingModules) {
      await Topic.deleteMany({ module: m._id });
      await Module.deleteOne({ _id: m._id });
    }

    const lastModule = await Module.findOne({ technology: reactTech._id }).sort({ order: -1 });
    let currentModuleOrder = lastModule ? lastModule.order + 1 : 0;
    
    for (const phase of newPhases) {
      const newModule = new Module({ user: user._id, technology: reactTech._id, title: phase.title, order: currentModuleOrder++ });
      await newModule.save();
      let currentTopicOrder = 0;
      for (const topicTitle of phase.topics) {
        try {
            const newTopic = new Topic({ user: user._id, module: newModule._id, title: topicTitle, order: currentTopicOrder++ });
            await newTopic.save();
        } catch (err) {
            console.log("Skipping duplicate:", topicTitle);
        }
      }
    }
    reactTech.updatedAt = new Date();
    await reactTech.save();
    console.log("Success");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}
seed();

