import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import User from './src/models/User.js';
import Technology from './src/models/Technology.js';
import Module from './src/models/Module.js';
import Topic from './src/models/Topic.js';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/devbrain';

const syllabus = [
  {
    moduleTitle: "🔥 JAVASCRIPT VVIP INTERVIEW CONCEPTS",
    topics: [
      "Execution Context", "Call Stack", "Scope Chain", "Lexical Scope", "Hoisting", 
      "Temporal Dead Zone", "Closures", "Higher-Order Functions", "First-Class Functions", 
      "this", "call / apply / bind", "Prototype Chain", "Promises", "Async/Await", 
      "Event Loop", "Microtask vs Macrotask", "Callback Queue", "Event Bubbling", 
      "Event Capturing", "Event Delegation", "Debouncing", "Throttling", 
      "Shallow vs Deep Copy", "Pass by Value vs Reference", "Type Coercion", 
      "== vs ===", "Currying", "Memoization", "Generator Functions", "Iterators"
    ]
  },
  {
    moduleTitle: "JAVASCRIPT INTERVIEW TRAPS",
    topics: [
      "var vs let vs const", "== vs === equality", "null vs undefined", "NaN", "typeof null", 
      "typeof [] array", "typeof function", "0 == false trap zero", "[] == false trap array", "[] == [] trap array equality", 
      "{} == {} trap object equality", "this output questions", "Closure output questions", 
      "Hoisting output questions", "Event Loop output questions", "Promise output questions", 
      "setTimeout output questions", "Prototype output questions"
    ]
  },
  {
    moduleTitle: "JAVASCRIPT CODING INTERVIEW",
    topics: [
      "Reverse a String", "Palindrome", "Character Frequency", "Remove Duplicates", 
      "Find Maximum", "Find Minimum", "Flatten Array", "Sum of Array", "Group Array Objects", 
      "Sort Objects", "Array Intersection", "Array Difference", "Frequency Counter", 
      "Implement map()", "Implement filter()", "Implement reduce()", "Implement forEach()", 
      "Implement bind()", "Implement debounce()", "Implement throttle()", 
      "Implement Promise.all()", "Closure Counter", "Memoization", "Currying", "Deep Clone"
    ]
  },
  {
    moduleTitle: "PHASE 1: JAVASCRIPT FUNDAMENTALS",
    topics: [
      "JavaScript Introduction", "JavaScript Engine", "How JavaScript Executes Code", 
      "Variables — var, let, const", "Data Types", "Primitive vs Non-Primitive", 
      "Type Checking — typeof", "Type Conversion", "Type Coercion", "Truthy and Falsy Values", 
      "null vs undefined", "== vs === equality", "Operators", "Template Literals", "Strict Mode — \"use strict\""
    ]
  },
  {
    moduleTitle: "PHASE 2: SCOPE, HOISTING & EXECUTION",
    topics: [
      "Global Scope", "Function Scope", "Block Scope", "Lexical Scope", "Scope Chain", 
      "Hoisting", "Hoisting of var", "Hoisting of let and const", "Temporal Dead Zone (TDZ)", 
      "Function Hoisting", "Execution Context", "Global Execution Context", 
      "Function Execution Context", "Creation Phase", "Execution Phase", 
      "Variable Environment", "Lexical Environment"
    ]
  },
  {
    moduleTitle: "PHASE 3: FUNCTIONS — INTERVIEW CORE",
    topics: [
      "Function Declaration", "Function Expression", "Arrow Function", "Anonymous Function", 
      "Callback Function", "First-Class Functions", "Higher-Order Functions", "Pure Functions", 
      "Impure Functions", "IIFE", "Function Parameters", "Default Parameters", 
      "Rest Parameters", "Returning Functions", "Functions as Arguments", "Functions Returning Functions"
    ]
  },
  {
    moduleTitle: "PHASE 4: CLOSURES & ADVANCED FUNCTION CONCEPTS",
    topics: [
      "Closure", "How Closure Works", "Lexical Environment + Closure", "Closure with Functions", 
      "Closure with Loops", "Closure for Data Privacy", "Closure in Event Handlers", 
      "Closure in setTimeout", "Closure in React", "Practical Closure Examples", 
      "Common Closure Interview Problems"
    ]
  },
  {
    moduleTitle: "PHASE 5: this, CALL, APPLY & BIND",
    topics: [
      "this Keyword", "this in Global Context", "this inside Regular Function", 
      "this inside Object", "this inside Nested Function", "this inside Arrow Function", 
      "this inside Classes", "call()", "apply()", "bind()", "Difference between call, apply, bind", 
      "Method Borrowing", "Explicit Binding", "Implicit Binding"
    ]
  },
  {
    moduleTitle: "PHASE 6: OBJECTS, PROTOTYPES & OOP",
    topics: [
      "Object Basics", "Object Creation", "Object Destructuring", "Object Methods", 
      "Property Access", "Computed Properties", "Object.keys()", "Object.values()", 
      "Object.entries()", "Object.assign()", "Object Immutability", "Prototype Concept", 
      "Prototype Chain", "__proto__ property", "prototype property", "Prototypal Inheritance", 
      "Constructor Functions", "Classes", "constructor method", "extends", "super", 
      "Getters and Setters", "Encapsulation", "Inheritance", "Polymorphism"
    ]
  },
  {
    moduleTitle: "PHASE 7: ARRAYS & HIGHER-ORDER ARRAY METHODS",
    topics: [
      "Arrays", "Array Destructuring", "forEach()", "map()", "filter()", "reduce()", 
      "find()", "findIndex()", "some()", "every()", "includes()", "indexOf()", "sort()", 
      "slice()", "splice()", "concat()", "flat()", "flatMap()", "map vs forEach", 
      "filter vs find", "reduce interview problems"
    ]
  },
  {
    moduleTitle: "PHASE 8: DESTRUCTURING, SPREAD, REST & MODERN JS",
    topics: [
      "Array Destructuring", "Object Destructuring", "Nested Destructuring", 
      "Default Values in Destructuring", "Spread Operator", "Rest Operator", 
      "Spread vs Rest", "Default Parameters", "Optional Chaining ?.", 
      "Nullish Coalescing ??", "Short-Circuit Evaluation", "Template Literals", 
      "Enhanced Object Literals", "Computed Property Names"
    ]
  },
  {
    moduleTitle: "PHASE 9: ASYNCHRONOUS JAVASCRIPT",
    topics: [
      "Synchronous JavaScript", "Asynchronous JavaScript", "Callback Functions", 
      "Callback Hell", "Promise Introduction", "Promise States", "Creating Promises", 
      ".then()", ".catch()", ".finally()", "Promise Chaining", "Promise.all()", 
      "Promise.allSettled()", "Promise.race()", "Promise.any()", "async", "await", 
      "Error Handling with async/await", "Sequential vs Parallel Execution", "Async/Await vs Promises"
    ]
  },
  {
    moduleTitle: "PHASE 10: EVENT LOOP",
    topics: [
      "Call Stack", "Web APIs", "Callback Queue", "Microtask Queue", "Macrotask Queue", 
      "Event Loop", "setTimeout", "setInterval", "queueMicrotask", "Promise Microtasks", 
      "Task Priority", "Event Loop Execution Flow", "Microtask vs Macrotask", 
      "Browser Event Loop", "Node.js Event Loop Basics", "Output-Based Event Loop Questions"
    ]
  },
  {
    moduleTitle: "PHASE 11: EVENTS & DOM",
    topics: [
      "DOM Introduction", "DOM Tree", "Selecting Elements", "Creating Elements", 
      "Modifying Elements", "Event Listeners", "Event Object", "Event Bubbling", 
      "Event Capturing", "Event Delegation", "preventDefault()", "stopPropagation()", 
      "stopImmediatePropagation()", "Event Propagation", "Keyboard Events", 
      "Mouse Events", "Form Events"
    ]
  },
  {
    moduleTitle: "PHASE 12: DEBOUNCING, THROTTLING & PERFORMANCE",
    topics: [
      "Debouncing", "Throttling", "Debounce vs Throttle", "Search Input Debouncing", 
      "Scroll Throttling", "Resize Event Optimization", "Garbage Collection", 
      "Memory Management", "Memory Leak", "Performance Optimization"
    ]
  },
  {
    moduleTitle: "PHASE 13: MEMORY, COPY & IMMUTABILITY",
    topics: [
      "Stack Memory", "Heap Memory", "Primitive Storage", "Reference Types", 
      "Pass by Value", "Pass by Reference", "Shallow Copy", "Deep Copy", "Spread Copy", 
      "Object.assign()", "structuredClone()", "Immutable Data", "Garbage Collection", "Memory Leaks"
    ]
  },
  {
    moduleTitle: "PHASE 14: ES MODULES & ERROR HANDLING",
    topics: [
      "Modules", "export", "import", "Default Export", "Named Export", "CommonJS", 
      "ES Modules", "try", "catch", "finally", "throw", "Custom Errors", 
      "Error Handling in Promises", "Error Handling in Async/Await"
    ]
  }
];

async function run() {
  try {
    await mongoose.connect(MONGODB_URI);
    const users = await User.find();
    if (users.length === 0) {
      console.error('No users found.');
      process.exit(1);
    }
    const user = users[0];

    // Find or Create JavaScript Tech
    let tech = await Technology.findOne({ user: user._id, name: { $regex: /JavaScript/i } });
    if (tech) {
      console.log('Found existing JavaScript tech, deleting old modules...');
      const mods = await Module.find({ technology: tech._id });
      for (const m of mods) {
        await Topic.deleteMany({ module: m._id });
      }
      await Module.deleteMany({ technology: tech._id });
    } else {
      tech = await Technology.create({
        user: user._id,
        name: 'JavaScript',
        description: 'Master JavaScript Fundamentals, DOM, ES6+, Promises, Async/Await and Event Loop.',
        icon: 'terminal',
        color: 'bg-yellow-500',
        slug: 'javascript'
      });
    }

    let moduleOrder = 0;
    for (const phase of syllabus) {
      const newModule = await Module.create({
        user: user._id,
        technology: tech._id,
        title: phase.moduleTitle,
        order: moduleOrder++
      });

      let topicOrder = 0;
      for (const topicTitle of phase.topics) {
        // Strip out stars
        const cleanTitle = topicTitle.replace(/⭐/g, '').trim();
        
        // Create an MDN reference link
        const mdnLink = `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(cleanTitle + ' javascript')}`;
        
        await Topic.create({
          user: user._id,
          module: newModule._id,
          title: cleanTitle,
          order: topicOrder++,
          content: '', // Explicitly empty as requested by user
          resources: [mdnLink] // Added reference link as requested
        });
      }
    }

    console.log('✅ JavaScript Syllabus Seeded Successfully!');
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}

run();
