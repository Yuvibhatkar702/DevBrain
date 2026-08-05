export interface TopicContentPayload {
  notes: string;
  codeFiles: Array<{ name: string; content: string }>;
  resources: string[];
}

export const topicNotesMap: Record<string, TopicContentPayload> = {
  // === COMPONENTS ===
  'functional-components': {
    notes: `
      <h2>⚡ Functional Components in React</h2>
      <p>Functional components are plain JavaScript functions that accept <code>props</code> as an argument and return JSX elements describing the UI.</p>
      
      <h3>🎯 Key Interview Takeaways</h3>
      <ul>
        <li><strong>Modern Standard:</strong> Since React 16.8 (Hooks), functional components are the primary way to write React apps.</li>
        <li><strong>Stateless to Stateful:</strong> Historically stateless, they now handle state, side effects, and refs using Hooks.</li>
        <li><strong>Performance:</strong> Simpler to optimize, smaller bundle size, no <code>this</code> keyword confusion.</li>
      </ul>

      <h3>💡 Real-world Analogy</h3>
      <p>Think of a functional component as a <em>recipe function</em>: You pass in ingredients (props), and it returns a prepared dish (JSX UI).</p>

      <h3>🔥 Tricky Interview Questions</h3>
      <p><strong>Q1: Why are Functional Components preferred over Class Components?</strong><br/>
      <em>Answer:</em> They eliminate <code>this</code> binding issues, encourage cleaner logic separation via Custom Hooks, produce smaller JS bundle sizes, and align with React's modern concurrent rendering engine.</p>
    `,
    codeFiles: [{
      name: 'UserProfile.tsx',
      content: `import React from 'react';

interface UserProps {
  name: string;
  role: string;
}

export default function UserProfile({ name, role }: UserProps) {
  return (
    <div className="p-4 border rounded-lg shadow-sm">
      <h3 className="text-lg font-bold">{name}</h3>
      <p className="text-sm text-gray-500">{role}</p>
    </div>
  );
}`
    }],
    resources: ['https://react.dev/learn/your-first-component']
  },

  'creating-components': {
    notes: `
      <h2>🛠️ Creating & Exporting React Components</h2>
      <p>React components can be defined using function declarations or arrow functions, and exported as default or named exports.</p>

      <h3>🎯 Best Practices</h3>
      <ul>
        <li>Component names <strong>MUST start with a capital letter</strong> (e.g., <code>Header</code>, not <code>header</code>).</li>
        <li>Keep components pure: given the same inputs (props), a component must always return the same JSX.</li>
        <li>Prefer named exports for better IDE auto-complete and refactoring.</li>
      </ul>

      <h3>🔥 Interview Pitfall</h3>
      <p><strong>Never define a component INSIDE another component!</strong> Doing so re-creates the child component definition on every render, causing DOM node destruction and input focus loss.</p>
    `,
    codeFiles: [{
      name: 'Button.tsx',
      content: `import React from 'react';

export function PrimaryButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="px-4 py-2 bg-blue-600 text-white rounded">
      {label}
    </button>
  );
}`
    }],
    resources: ['https://react.dev/learn/importing-and-exporting-components']
  },

  'reusable-components': {
    notes: `
      <h2>🔄 Reusable Components & Composition</h2>
      <p>Reusability is the cornerstone of React architecture. Components should follow the <strong>Single Responsibility Principle (SRP)</strong>.</p>
      
      <h3>🎯 Core Principles</h3>
      <ul>
        <li><strong>Prop-driven Customization:</strong> Use props to control styling, behavior, and content.</li>
        <li><strong>Composition over Inheritance:</strong> Use <code>children</code> props to compose flexible card, modal, or container components.</li>
      </ul>
    `,
    codeFiles: [{
      name: 'Card.tsx',
      content: `import React from 'react';

export function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border p-4 rounded-xl shadow">
      <h4 className="font-bold border-b pb-2 mb-3">{title}</h4>
      <div>{children}</div>
    </div>
  );
}`
    }],
    resources: ['https://react.dev/learn/passing-props-to-a-component']
  },

  'nested-components': {
    notes: `
      <h2>🧩 Nested Components Architecture</h2>
      <p>Building complex UIs by nesting modular child components inside layout components.</p>
      
      <h3>🎯 Key Rule</h3>
      <p>Define child components in separate files or at module root scope — never inside the body of a parent component function.</p>
    `,
    codeFiles: [{
      name: 'Dashboard.tsx',
      content: `import React from 'react';

function Header() {
  return <header className="p-4 bg-gray-100">Header Content</header>;
}

function Sidebar() {
  return <aside className="w-64 p-4 border-r">Sidebar Links</aside>;
}

export default function Dashboard() {
  return (
    <div className="flex flex-col h-screen">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6">Main Content</main>
      </div>
    </div>
  );
}`
    }],
    resources: ['https://react.dev/learn/your-first-component']
  },

  'class-components-legacy': {
    notes: `
      <h2>🏛️ Class Components (Legacy React)</h2>
      <p>Class components extend <code>React.Component</code> and require a <code>render()</code> method. Essential to understand when maintaining legacy codebases.</p>
      
      <h3>🎯 Lifecycle Mapping to Hooks</h3>
      <ul>
        <li><code>componentDidMount</code> ➔ <code>useEffect(() => {}, [])</code></li>
        <li><code>componentDidUpdate</code> ➔ <code>useEffect(() => {}, [deps])</code></li>
        <li><code>componentWillUnmount</code> ➔ <code>useEffect(() => () => cleanup(), [])</code></li>
      </ul>
    `,
    codeFiles: [{
      name: 'LegacyCounter.tsx',
      content: `import React, { Component } from 'react';

interface State { count: number }

export class LegacyCounter extends Component<{}, State> {
  state: State = { count: 0 };

  increment = () => {
    this.setState(prev => ({ count: prev.count + 1 }));
  };

  render() {
    return (
      <button onClick={this.increment}>Count: {this.state.count}</button>
    );
  }
}`
    }],
    resources: ['https://react.dev/reference/react/Component']
  },

  // === PROPS ===
  'passing-props': {
    notes: `
      <h2>📦 Passing & Receiving Props</h2>
      <p>Props are read-only inputs passed from parent components to child components, establishing a top-down (unidirectional) data flow.</p>

      <h3>🎯 Core Rules</h3>
      <ul>
        <li><strong>Immutability:</strong> A component must NEVER modify its own props.</li>
        <li><strong>Data Types:</strong> Props can be primitives, objects, arrays, functions (callbacks), or JSX elements.</li>
      </ul>
    `,
    codeFiles: [{
      name: 'Greeting.tsx',
      content: `import React from 'react';

interface GreetingProps {
  user: { name: string; age: number };
  onLogout: () => void;
}

export function Greeting({ user, onLogout }: GreetingProps) {
  return (
    <div>
      <h2>Welcome back, {user.name}!</h2>
      <button onClick={onLogout}>Logout</button>
    </div>
  );
}`
    }],
    resources: ['https://react.dev/learn/passing-props-to-a-component']
  },

  'default-props': {
    notes: `
      <h2>⚙️ Default Props & Fallbacks</h2>
      <p>Default props provide fallback values when a prop is not passed by the parent component.</p>
      
      <h3>🎯 Modern Syntax vs Legacy</h3>
      <p>In modern React, use ES6 Default Parameters directly in function destructuring instead of <code>Component.defaultProps</code>.</p>
    `,
    codeFiles: [{
      name: 'Badge.tsx',
      content: `import React from 'react';

// Recommended ES6 Default Parameter syntax
export function Badge({ text = 'New', variant = 'info' }: { text?: string; variant?: 'info' | 'warning' }) {
  return (
    <span className={\`px-2 py-1 text-xs rounded \${variant === 'info' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}\`}>
      {text}
    </span>
  );
}`
    }],
    resources: ['https://react.dev/learn/passing-props-to-a-component#specifying-a-default-value-for-a-prop']
  },

  'children-props': {
    notes: `
      <h2>🎁 Children Props & Container Pattern</h2>
      <p>The <code>children</code> prop automatically receives content passed between opening and closing component tags.</p>

      <h3>🎯 Key Benefits</h3>
      <ul>
        <li>Allows generic wrapper components (Modals, Cards, Layouts).</li>
        <li>Prevents prop drilling by enabling JSX composition.</li>
      </ul>
    `,
    codeFiles: [{
      name: 'ModalWrapper.tsx',
      content: `import React from 'react';

export function Modal({ isOpen, children }: { isOpen: boolean; children: React.ReactNode }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl min-w-[300px]">
        {children}
      </div>
    </div>
  );
}`
    }],
    resources: ['https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children']
  },

  'prop-drilling': {
    notes: `
      <h2>🪜 Prop Drilling & Architecture Solutions</h2>
      <p>Prop drilling is the process of passing props through multiple nested intermediate components that do not need the data themselves.</p>

      <h3>🎯 Solutions for Prop Drilling</h3>
      <ol>
        <li><strong>Component Composition (Children Prop):</strong> Pass JSX directly down.</li>
        <li><strong>Context API:</strong> For global app settings (theme, user auth).</li>
        <li><strong>State Management Libraries:</strong> Redux Toolkit, Zustand, Jotai.</li>
      </ol>
    `,
    codeFiles: [{
      name: 'CompositionExample.tsx',
      content: `import React from 'react';

// Instead of passing user through Header -> Nav -> UserMenu, pass UserMenu as children!
export function Header({ children }: { children: React.ReactNode }) {
  return (
    <header className="flex justify-between items-center p-4 border-b">
      <h1>Logo</h1>
      {children}
    </header>
  );
}`
    }],
    resources: ['https://react.dev/learn/passing-data-deeply-with-context']
  },

  // === STATE ===
  'what-is-state-': {
    notes: `
      <h2>💾 What is State in React?</h2>
      <p>State represents component memory. It holds values that change over time and trigger a component re-render when updated.</p>

      <h3>🎯 State vs Variables</h3>
      <ul>
        <li>Normal JS variables reset on re-render and don't trigger UI updates.</li>
        <li>State variables persist across renders and trigger UI re-renders on update.</li>
      </ul>
    `,
    codeFiles: [{
      name: 'Counter.tsx',
      content: `import React, { useState } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}`
    }],
    resources: ['https://react.dev/learn/state-a-components-memory']
  },

  'updating-state': {
    notes: `
      <h2>🔄 Updating State & Batching (React 18)</h2>
      <p>State updates in React are asynchronous and batched for performance.</p>

      <h3>🎯 Important Rules</h3>
      <ul>
        <li><strong>Never mutate state directly!</strong> Always call the setter function (e.g., <code>setCount</code>).</li>
        <li><strong>Functional Updates:</strong> When new state depends on previous state, pass a function: <code>setCount(prev => prev + 1)</code>.</li>
        <li><strong>Automatic Batching:</strong> React 18 batches multiple state updates inside promises, timeouts, and native event handlers into a single render.</li>
      </ul>
    `,
    codeFiles: [{
      name: 'BatchUpdate.tsx',
      content: `import React, { useState } from 'react';

export function TripleCounter() {
  const [count, setCount] = useState(0);

  const handleTripleIncrement = () => {
    // Correct way when state depends on previous value
    setCount(prev => prev + 1);
    setCount(prev => prev + 1);
    setCount(prev => prev + 1);
  };

  return <button onClick={handleTripleIncrement}>Triple Add: {count}</button>;
}`
    }],
    resources: ['https://react.dev/learn/queueing-a-series-of-state-updates']
  },

  'state-vs-props': {
    notes: `
      <h2>⚔️ State vs Props Comparison</h2>
      <table border="1" style="width:100%; border-collapse:collapse; text-align:left;">
        <thead>
          <tr>
            <th>Feature</th>
            <th>Props</th>
            <th>State</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Ownership</strong></td>
            <td>Passed from Parent</td>
            <td>Created & Owned by Component</td>
          </tr>
          <tr>
            <td><strong>Mutability</strong></td>
            <td>Read-Only (Immutable)</td>
            <td>Mutable via Setter Function</td>
          </tr>
          <tr>
            <td><strong>Trigger Re-render</strong></td>
            <td>Yes (when parent passes new props)</td>
            <td>Yes (when state setter is called)</td>
          </tr>
        </tbody>
      </table>
    `,
    codeFiles: [{
      name: 'StateVsPropsDemo.tsx',
      content: `import React, { useState } from 'react';

function Child({ title }: { title: string }) {
  // title is a Read-Only Prop
  return <h3>{title}</h3>;
}

export function Parent() {
  // titleText is Parent State
  const [titleText, setTitleText] = useState("Initial Title");

  return (
    <div>
      <Child title={titleText} />
      <button onClick={() => setTitleText("Updated Title")}>Change</button>
    </div>
  );
}`
    }],
    resources: ['https://react.dev/learn/state-a-components-memory']
  },

  // === EVENT HANDLING ===
  'click-events': {
    notes: `
      <h2>🖱️ Click Events & Passing Arguments</h2>
      <p>Handling user clicks using <code>onClick</code> handlers in React JSX.</p>

      <h3>🎯 Passing Parameters</h3>
      <p>Wrap event handler in an inline arrow function: <code>onClick={() =&gt; handleClick(id)}</code>. Passing <code>onClick={handleClick(id)}</code> executes it immediately during render!</p>
    `,
    codeFiles: [{
      name: 'ItemDeleteButton.tsx',
      content: `import React from 'react';

export function DeleteButton({ itemId, onDelete }: { itemId: string; onDelete: (id: string) => void }) {
  return (
    <button onClick={() => onDelete(itemId)} className="text-red-500">
      Delete Item #{itemId}
    </button>
  );
}`
    }],
    resources: ['https://react.dev/learn/responding-to-events']
  },

  // === HOOKS ===
  'usestate-hook': {
    notes: `
      <h2>🪝 useState Hook Masterclass</h2>
      <p><code>useState</code> is the primary hook for preserving state values across component renders.</p>

      <h3>🎯 Advanced Concepts</h3>
      <ul>
        <li><strong>Lazy Initializer:</strong> Pass a function to <code>useState(() => expensiveCompute())</code> to compute initial state only on initial mount.</li>
        <li><strong>State Immutability:</strong> For objects/arrays, return a new object reference using spread operators or Immer.</li>
      </ul>
    `,
    codeFiles: [{
      name: 'TodoListState.tsx',
      content: `import React, { useState } from 'react';

export function TodoList() {
  const [todos, setTodos] = useState<string[]>([]);
  const [input, setInput] = useState('');

  const addTodo = () => {
    if (!input.trim()) return;
    setTodos(prev => [...prev, input.trim()]);
    setInput('');
  };

  return (
    <div>
      <input value={input} onChange={e => setInput(e.target.value)} />
      <button onClick={addTodo}>Add Todo</button>
      <ul>{todos.map((t, i) => <li key={i}>{t}</li>)}</ul>
    </div>
  );
}`
    }],
    resources: ['https://react.dev/reference/react/useState']
  },

  'useeffect-hook': {
    notes: `
      <h2>🪝 useEffect & Side Effects</h2>
      <p><code>useEffect</code> lets you synchronize a component with external systems (APIs, DOM timers, subscriptions).</p>

      <h3>🎯 Dependency Array Scenarios</h3>
      <ul>
        <li><code>useEffect(fn)</code>: Runs after EVERY render.</li>
        <li><code>useEffect(fn, [])</code>: Runs ONLY ONCE on initial mount.</li>
        <li><code>useEffect(fn, [a, b])</code>: Runs on mount AND when <code>a</code> or <code>b</code> change.</li>
      </ul>

      <h3>🔥 Cleanup Function</h3>
      <p>Return a cleanup function to clean up subscriptions, DOM event listeners, or timers before component unmounts or re-runs the effect.</p>
    `,
    codeFiles: [{
      name: 'WindowResizeTracker.tsx',
      content: `import React, { useState, useEffect } from 'react';

export function WindowSize() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    
    // Cleanup Listener on Unmount
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return <div>Window Width: {width}px</div>;
}`
    }],
    resources: ['https://react.dev/reference/react/useEffect']
  },

  'usecontext-hook': {
    notes: `
      <h2>🪝 useContext & Context API</h2>
      <p>Provides a way to share values (theme, auth state) across the entire component tree without prop drilling.</p>
    `,
    codeFiles: [{
      name: 'ThemeContext.tsx',
      content: `import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext<{ theme: string; toggleTheme: () => void }>({ theme: 'dark', toggleTheme: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light'|'dark'>('dark');
  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);`
    }],
    resources: ['https://react.dev/reference/react/useContext']
  },

  'useref-hook': {
    notes: `
      <h2>🪝 useRef Hook (DOM Access & Mutable References)</h2>
      <p><code>useRef</code> returns a mutable ref object whose <code>.current</code> property persists across renders without triggering a re-render when changed.</p>

      <h3>🎯 Primary Use Cases</h3>
      <ol>
        <li>Accessing underlying HTML DOM elements (input focus, canvas drawing, media play).</li>
        <li>Storing mutable timer IDs or previous state values across renders.</li>
      </ol>
    `,
    codeFiles: [{
      name: 'FocusInput.tsx',
      content: `import React, { useRef } from 'react';

export function TextInputWithFocusButton() {
  const inputEl = useRef<HTMLInputElement>(null);

  const onButtonClick = () => {
    inputEl.current?.focus();
  };

  return (
    <div>
      <input ref={inputEl} type="text" className="border p-2" />
      <button onClick={onButtonClick}>Focus Input</button>
    </div>
  );
}`
    }],
    resources: ['https://react.dev/reference/react/useRef']
  },

  'usememo-hook': {
    notes: `
      <h2>🪝 useMemo Hook (Memoizing Expensive Calculations)</h2>
      <p><code>useMemo</code> caches the result of a calculation between re-renders to prevent unnecessary recalculations of CPU-expensive tasks.</p>

      <h3>🎯 When to Use</h3>
      <ul>
        <li>Filtering or sorting large arrays (1,000+ items).</li>
        <li>Ensuring object/array reference equality passed as props to memoized child components (<code>React.memo</code>).</li>
      </ul>
    `,
    codeFiles: [{
      name: 'ExpensiveFilter.tsx',
      content: `import React, { useState, useMemo } from 'react';

export function ProductSearch({ products }: { products: Array<{ name: string; price: number }> }) {
  const [query, setQuery] = useState('');

  const filteredProducts = useMemo(() => {
    console.log("Filtering products...");
    return products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
  }, [products, query]);

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search..." />
      <p>Found {filteredProducts.length} items</p>
    </div>
  );
}`
    }],
    resources: ['https://react.dev/reference/react/useMemo']
  },

  'usecallback-hook': {
    notes: `
      <h2>🪝 useCallback Hook (Function Reference Stability)</h2>
      <p><code>useCallback</code> caches a function definition between renders to prevent breaking reference equality on callback props passed to memoized components.</p>
    `,
    codeFiles: [{
      name: 'CallbackDemo.tsx',
      content: `import React, { useState, useCallback } from 'react';

const ChildButton = React.memo(({ onClick }: { onClick: () => void }) => {
  console.log("ChildButton rendered!");
  return <button onClick={onClick}>Click Me</button>;
});

export function ParentContainer() {
  const [count, setCount] = useState(0);

  const handleClick = useCallback(() => {
    console.log("Button clicked!");
  }, []);

  return (
    <div>
      <button onClick={() => setCount(c => c + 1)}>Count: {count}</button>
      <ChildButton onClick={handleClick} />
    </div>
  );
}`
    }],
    resources: ['https://react.dev/reference/react/useCallback']
  },

  'usereducer-hook': {
    notes: `
      <h2>🪝 useReducer Hook (Complex State Management)</h2>
      <p>An alternative to <code>useState</code> for managing complex state objects or state logic involving multiple sub-values.</p>
    `,
    codeFiles: [{
      name: 'ShoppingCartReducer.tsx',
      content: `import React, { useReducer } from 'react';

interface CartState { count: number }
type Action = { type: 'increment' } | { type: 'decrement' } | { type: 'reset' };

function cartReducer(state: CartState, action: Action): CartState {
  switch (action.type) {
    case 'increment': return { count: state.count + 1 };
    case 'decrement': return { count: Math.max(0, state.count - 1) };
    case 'reset': return { count: 0 };
    default: return state;
  }
}

export function ShoppingCart() {
  const [state, dispatch] = useReducer(cartReducer, { count: 0 });

  return (
    <div>
      <h3>Items in Cart: {state.count}</h3>
      <button onClick={() => dispatch({ type: 'increment' })}>+</button>
      <button onClick={() => dispatch({ type: 'decrement' })}>-</button>
      <button onClick={() => dispatch({ type: 'reset' })}>Reset</button>
    </div>
  );
}`
    }],
    resources: ['https://react.dev/reference/react/useReducer']
  },

  // === REACT ROUTER ===
  'react-router': {
    notes: `
      <h2>🌐 React Router v6 Architecture</h2>
      <p>Enables dynamic, client-side routing for Single Page Applications (SPAs).</p>

      <h3>🎯 Essential Hooks & Components</h3>
      <ul>
        <li><code>&lt;BrowserRouter&gt;</code>: Top-level wrapper holding browser URL state.</li>
        <li><code>&lt;Routes&gt; &amp; &lt;Route&gt;</code>: Route definitions mapping path to component.</li>
        <li><code>useNavigate()</code>: Programmatic navigation.</li>
        <li><code>useParams()</code>: Dynamic route URL parameter extraction.</li>
      </ul>
    `,
    codeFiles: [{
      name: 'AppRouter.tsx',
      content: `import React from 'react';
import { BrowserRouter, Routes, Route, Link, useParams } from 'react-router-dom';

function UserPage() {
  const { id } = useParams();
  return <h3>Viewing User #{id}</h3>;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <nav className="flex gap-4 p-4 border-b">
        <Link to="/">Home</Link>
        <Link to="/user/42">User Profile</Link>
      </nav>
      <Routes>
        <Route path="/" element={<h2>Home Page</h2>} />
        <Route path="/user/:id" element={<UserPage />} />
      </Routes>
    </BrowserRouter>
  );
}`
    }],
    resources: ['https://reactrouter.com/en/main']
  },

  // === REDUX TOOLKIT ===
  'state-management-redux-others': {
    notes: `
      <h2>⚡ Redux Toolkit & State Management</h2>
      <p>Redux Toolkit (RTK) is the official, standardized approach for writing Redux logic.</p>

      <h3>🎯 Core RTK Concepts</h3>
      <ul>
        <li><code>configureStore()</code>: Wraps Redux createStore with default thunk and devtools middleware.</li>
        <li><code>createSlice()</code>: Combines state, reducers, and action creators into a single module.</li>
        <li><code>createAsyncThunk()</code>: Handles async API requests inside Redux actions.</li>
      </ul>
    `,
    codeFiles: [{
      name: 'counterSlice.ts',
      content: `import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CounterState { value: number }

const initialState: CounterState = { value: 0 };

export const counterSlice = createSlice({
  name: 'counter',
  initialState,
  reducers: {
    increment: (state) => { state.value += 1; },
    decrement: (state) => { state.value -= 1; },
    incrementByAmount: (state, action: PayloadAction<number>) => { state.value += action.payload; },
  },
});

export const { increment, decrement, incrementByAmount } = counterSlice.actions;
export default counterSlice.reducer;`
    }],
    resources: ['https://redux-toolkit.js.org/']
  }
};
