export type CodeFile = {
  name: string;
  content: string;
};

export type SyllabusTopic = {
  id: string;
  title: string;
  phase?: string;
  completed: boolean;
  notes?: string;
  codeSnippet?: string;
  codeFiles?: CodeFile[];
  references?: string[];
};

export type Subject = {
  id: string;
  name: string;
  color: string;
  iconType: 'react' | 'node' | 'database' | 'algo' | 'architecture' | 'code';
  topics: SyllabusTopic[];
};

export const LOCAL_STORAGE_KEY = 'devbrain_mock_syllabus';

export const MOCK_SYLLABUS: Subject[] = [
  {
    id: 'react',
    name: 'React.js Mastery (0 to 100)',
    color: 'bg-blue-500',
    iconType: 'react',
    topics: [
      { id: 'r1-1', phase: 'PHASE 1 – React Fundamentals', title: 'Introduction (What is React, Why React, History)', completed: false },
      { id: 'r1-2', phase: 'PHASE 1 – React Fundamentals', title: 'SPA vs MPA & React Ecosystem / Architecture', completed: false },
      { id: 'r1-3', phase: 'PHASE 1 – React Fundamentals', title: 'Environment Setup (Node.js, npm, npx, Vite, CRA)', completed: false },
      { id: 'r1-4', phase: 'PHASE 1 – React Fundamentals', title: 'Folder Structure & package.json', completed: false },
      { id: 'r1-5', phase: 'PHASE 1 – React Fundamentals', title: 'JSX Basics, Expressions, Attributes, Nested JSX', completed: false },
      { id: 'r1-6', phase: 'PHASE 1 – React Fundamentals', title: 'Fragments, Comments, JSX Rules', completed: false },
      { id: 'r1-7', phase: 'PHASE 1 – React Fundamentals', title: 'Functional Components & Naming', completed: false },
      { id: 'r1-8', phase: 'PHASE 1 – React Fundamentals', title: 'Reusable & Splitting Components, Composition', completed: false },
      { id: 'r1-9', phase: 'PHASE 1 – React Fundamentals', title: 'Rendering UI & Dynamic/Conditional Rendering', completed: false },
      { id: 'r1-10', phase: 'PHASE 1 – React Fundamentals', title: 'List Rendering', completed: false },

      { id: 'r2-1', phase: 'PHASE 2 – Props', title: 'Passing Props & Children Props', completed: false },
      { id: 'r2-2', phase: 'PHASE 2 – Props', title: 'Default Props & Props Destructuring', completed: false },
      { id: 'r2-3', phase: 'PHASE 2 – Props', title: 'Prop Drilling & Props Validation', completed: false },

      { id: 'r3-1', phase: 'PHASE 3 – State', title: 'useState & State Updates', completed: false },
      { id: 'r3-2', phase: 'PHASE 3 – State', title: 'Functional Updates & Object/Array State', completed: false },
      { id: 'r3-3', phase: 'PHASE 3 – State', title: 'Immutable Updates & Derived State', completed: false },
      { id: 'r3-4', phase: 'PHASE 3 – State', title: 'Lifting State Up', completed: false },

      { id: 'r4-1', phase: 'PHASE 4 – Events', title: 'Click, Form, Keyboard & Mouse Events', completed: false },
      { id: 'r4-2', phase: 'PHASE 4 – Events', title: 'Event Object, Prevent Default, Stop Propagation', completed: false },

      { id: 'r5-1', phase: 'PHASE 5 – Forms', title: 'Controlled vs Uncontrolled Components', completed: false },
      { id: 'r5-2', phase: 'PHASE 5 – Forms', title: 'Form Validation, Multiple Inputs, Dynamic Forms', completed: false },
      { id: 'r5-3', phase: 'PHASE 5 – Forms', title: 'React Hook Form & Formik', completed: false },

      { id: 'r6-1', phase: 'PHASE 6 – Hooks', title: 'useState (Everything)', completed: false },
      { id: 'r6-2', phase: 'PHASE 6 – Hooks', title: 'useEffect (Lifecycle, Dependencies, Cleanup, APIs, Timers)', completed: false },
      { id: 'r6-3', phase: 'PHASE 6 – Hooks', title: 'useContext (Context API, Provider, Consumer, Global State)', completed: false },
      { id: 'r6-4', phase: 'PHASE 6 – Hooks', title: 'useReducer (Reducer, Dispatch, Actions, Complex State)', completed: false },
      { id: 'r6-5', phase: 'PHASE 6 – Hooks', title: 'useRef (DOM Reference, Mutable Values, Focus Input)', completed: false },
      { id: 'r6-6', phase: 'PHASE 6 – Hooks', title: 'useMemo & useCallback (Memoization, Performance, Shallow Comparison)', completed: false },
      { id: 'r6-7', phase: 'PHASE 6 – Hooks', title: 'Advanced Hooks (useLayoutEffect, useImperativeHandle, forwardRef, useId)', completed: false },
      { id: 'r6-8', phase: 'PHASE 6 – Hooks', title: 'React 18 Hooks (useTransition, useDeferredValue, useSyncExternalStore)', completed: false },
      { id: 'r6-9', phase: 'PHASE 6 – Hooks', title: 'Custom Hooks (Creating, Reusability, Best Practices)', completed: false },

      { id: 'r7-1', phase: 'PHASE 7 – Styling', title: 'CSS Modules, Tailwind CSS, SCSS', completed: false },
      { id: 'r7-2', phase: 'PHASE 7 – Styling', title: 'Styled Components & Emotion', completed: false },
      { id: 'r7-3', phase: 'PHASE 7 – Styling', title: 'Dynamic Styling & Theming', completed: false },

      { id: 'r8-1', phase: 'PHASE 8 – Routing', title: 'React Router Installation, BrowserRouter, Routes, Route', completed: false },
      { id: 'r8-2', phase: 'PHASE 8 – Routing', title: 'Link, NavLink, Outlet, Nested & Layout Routes', completed: false },
      { id: 'r8-3', phase: 'PHASE 8 – Routing', title: 'Dynamic Routes, URL & Query Params (useParams, useLocation)', completed: false },
      { id: 'r8-4', phase: 'PHASE 8 – Routing', title: 'useNavigate, Protected Routes, Lazy Routes, Error/404 Page', completed: false },

      { id: 'r9-1', phase: 'PHASE 9 – API Integration', title: 'Fetch & Axios (CRUD, Loading, Error Handling)', completed: false },
      { id: 'r9-2', phase: 'PHASE 9 – API Integration', title: 'Retry, Pagination, Infinite Scroll', completed: false },
      { id: 'r9-3', phase: 'PHASE 9 – API Integration', title: 'Debouncing & Throttling', completed: false },

      { id: 'r10-1', phase: 'PHASE 10 – State Management', title: 'Context API (Revisited)', completed: false },
      { id: 'r10-2', phase: 'PHASE 10 – State Management', title: 'Redux Toolkit (Store, Slice, Reducer, Actions, AsyncThunk)', completed: false },
      { id: 'r10-3', phase: 'PHASE 10 – State Management', title: 'Zustand, Jotai, Recoil', completed: false },
      { id: 'r10-4', phase: 'PHASE 10 – State Management', title: 'TanStack Query (Queries, Mutations, Caching, Invalidation)', completed: false },

      { id: 'r11-1', phase: 'PHASE 11 – Performance Optimization', title: 'React.memo, useMemo, useCallback', completed: false },
      { id: 'r11-2', phase: 'PHASE 11 – Performance Optimization', title: 'Lazy Loading, Suspense, Code Splitting', completed: false },
      { id: 'r11-3', phase: 'PHASE 11 – Performance Optimization', title: 'Virtualization, Image & Bundle Optimization', completed: false },

      { id: 'r12-1', phase: 'PHASE 12 – Advanced React', title: 'Portals & Error Boundaries', completed: false },
      { id: 'r12-2', phase: 'PHASE 12 – Advanced React', title: 'Higher Order Components & Render Props', completed: false },
      { id: 'r12-3', phase: 'PHASE 12 – Advanced React', title: 'Compound Components & Headless Components', completed: false },
      { id: 'r12-4', phase: 'PHASE 12 – Advanced React', title: 'Context Composition & Dynamic Imports', completed: false },

      { id: 'r13-1', phase: 'PHASE 13 – Authentication', title: 'JWT, Refresh Token, Login/Logout', completed: false },
      { id: 'r13-2', phase: 'PHASE 13 – Authentication', title: 'Protected Routes & RBAC', completed: false },
      { id: 'r13-3', phase: 'PHASE 13 – Authentication', title: 'OAuth & Google Login', completed: false },

      { id: 'r14-1', phase: 'PHASE 14 – File Handling', title: 'Upload Files, Preview Images', completed: false },
      { id: 'r14-2', phase: 'PHASE 14 – File Handling', title: 'Drag & Drop, Multiple Upload, Cloudinary', completed: false },

      { id: 'r15-1', phase: 'PHASE 15 – Testing', title: 'Jest & React Testing Library', completed: false },
      { id: 'r15-2', phase: 'PHASE 15 – Testing', title: 'Unit Testing, Integration Testing', completed: false },
      { id: 'r15-3', phase: 'PHASE 15 – Testing', title: 'Mocking & Snapshot Testing', completed: false },

      { id: 'r16-1', phase: 'PHASE 16 – TypeScript with React', title: 'Props, Interfaces, Types', completed: false },
      { id: 'r16-2', phase: 'PHASE 16 – TypeScript with React', title: 'Generic Components, Typed Hooks, Utility Types', completed: false },

      { id: 'r17-1', phase: 'PHASE 17 – Animations', title: 'Framer Motion, React Spring, GSAP, Lottie', completed: false },

      { id: 'r18-1', phase: 'PHASE 18 – Design Patterns', title: 'Atomic Design & Feature-Based Structure', completed: false },
      { id: 'r18-2', phase: 'PHASE 18 – Design Patterns', title: 'Container/Presentational, Custom Hooks Pattern', completed: false },
      { id: 'r18-3', phase: 'PHASE 18 – Design Patterns', title: 'Compound Components, Render Props, HOC', completed: false },

      { id: 'r19-1', phase: 'PHASE 19 – Project Architecture', title: 'Folder Structure (Services, Hooks, Components, Utils)', completed: false },
      { id: 'r19-2', phase: 'PHASE 19 – Project Architecture', title: 'Constants, API Layer, Config & Environment Variables', completed: false },

      { id: 'r20-1', phase: 'PHASE 20 – Security', title: 'XSS, CSRF, Sanitization', completed: false },
      { id: 'r20-2', phase: 'PHASE 20 – Security', title: 'Secure Storage & Authentication Security', completed: false },

      { id: 'r21-1', phase: 'PHASE 21 – Build & Deployment', title: 'Vite Build & Environment Variables', completed: false },
      { id: 'r21-2', phase: 'PHASE 21 – Build & Deployment', title: 'Netlify, Vercel, Render', completed: false },
      { id: 'r21-3', phase: 'PHASE 21 – Build & Deployment', title: 'Docker, CI/CD, GitHub Actions', completed: false },

      { id: 'r22-1', phase: 'PHASE 22 – React Interview Preparation', title: 'Core (Virtual DOM, Reconciliation, Diffing, Fiber, JSX)', completed: false },
      { id: 'r22-2', phase: 'PHASE 22 – React Interview Preparation', title: 'Advanced (React.memo vs useMemo, useEffect vs useLayoutEffect)', completed: false },
      { id: 'r22-3', phase: 'PHASE 22 – React Interview Preparation', title: 'Architecture (HOC vs Hooks, Redux vs Context, SSR vs CSR)', completed: false },
      { id: 'r22-4', phase: 'PHASE 22 – React Interview Preparation', title: 'Mechanics (Hydration, Lazy Loading, Code Splitting, Strict Mode)', completed: false },
      { id: 'r22-5', phase: 'PHASE 22 – React Interview Preparation', title: 'React 19 Features & Keys in Lists', completed: false },
    ]
  },
  {
    id: 'node',
    name: 'Node.js & Express',
    color: 'bg-green-600',
    iconType: 'node',
    topics: [
      { id: 'n1', phase: 'Backend Fundamentals', title: 'Event Loop & Async Programming', completed: false },
      { id: 'n2', phase: 'Backend Fundamentals', title: 'Express.js Fundamentals', completed: false },
    ]
  },
  {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    color: 'bg-orange-500',
    iconType: 'algo',
    topics: [
      { id: 'd1', phase: 'Basic Data Structures', title: 'Arrays & Strings', completed: false },
      { id: 'd2', phase: 'Basic Data Structures', title: 'Hash Tables & Sets', completed: false },
    ]
  }
];

export const getMockSyllabus = (): Subject[] => {
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.error(e);
  }
  return MOCK_SYLLABUS;
};

export const saveMockSyllabus = (subject: Subject) => {
  try {
    const current = getMockSyllabus();
    const index = current.findIndex(s => s.id === subject.id);
    if (index >= 0) {
      current[index] = subject;
    } else {
      current.push(subject);
    }
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(current));
  } catch (e) {
    console.error(e);
  }
};
