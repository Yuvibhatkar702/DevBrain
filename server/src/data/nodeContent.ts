export function getNodeContent(topicTitle: string, moduleTitle: string): string {
  const contentMap: Record<string, string> = {
    // Module 1 & 2
    "What is Node.js?": `
      <h2>⚡ What is Node.js?</h2>
      <p><strong>Node.js</strong> is an open-source, cross-platform JavaScript runtime environment that executes JavaScript code outside of a web browser. It allows developers to use JavaScript to write command line tools and for server-side scripting (running scripts server-side to produce dynamic web page content before the page is sent to the user's web browser).</p>
      <h3>🎯 Key Characteristics</h3>
      <ul>
        <li><strong>V8 Engine:</strong> Built on Google Chrome's highly optimized V8 JavaScript engine.</li>
        <li><strong>Event-Driven & Asynchronous:</strong> All APIs of Node.js library are asynchronous, meaning a Node.js based server never waits for an API to return data.</li>
        <li><strong>Single-Threaded but Highly Scalable:</strong> Node.js uses a single-threaded model with event looping. This mechanism helps the server respond in a non-blocking way, making it highly scalable.</li>
      </ul>
    `,
    "Node.js Architecture (Event Loop, V8)": `
      <h2>⚡ Node.js Architecture</h2>
      <p>Unlike traditional web servers (like Apache) that create a new thread for every request, Node.js uses a <strong>Single-Threaded Event Loop Model</strong>.</p>
      <h3>🎯 Core Components</h3>
      <ol>
        <li><strong>V8 Engine:</strong> Compiles JavaScript directly to native machine code for extreme speed.</li>
        <li><strong>libuv:</strong> A C library that provides asynchronous I/O capabilities. It implements the Event Loop and the Worker Pool (Thread Pool).</li>
        <li><strong>Event Loop:</strong> The heart of Node.js. It continuously checks the event queue and executes callbacks when asynchronous tasks (like DB queries or file reads) complete.</li>
        <li><strong>Thread Pool:</strong> While the main loop is single-threaded, libuv offloads heavy C++ tasks (like file system operations or cryptography) to a background thread pool (default 4 threads).</li>
      </ol>
    `,

    // Module 4: Asynchronous
    "Callbacks": `
      <h2>⚡ Callbacks</h2>
      <p>A <strong>Callback</strong> is a function passed as an argument to another function, which is then invoked inside the outer function to complete some kind of routine or action.</p>
      <p>In early Node.js, callbacks were the primary way to handle asynchronous operations. However, heavy reliance on them leads to deeply nested code known as <strong>Callback Hell</strong> (or the Pyramid of Doom).</p>
      <pre><code>fs.readFile('file.txt', (err, data) => {
  if (err) throw err;
  console.log(data);
});</code></pre>
    `,
    "Promises": `
      <h2>⚡ Promises</h2>
      <p>A <strong>Promise</strong> represents the eventual completion (or failure) of an asynchronous operation and its resulting value. It is a cleaner alternative to callbacks.</p>
      <h3>🎯 States of a Promise</h3>
      <ul>
        <li><strong>Pending:</strong> Initial state, neither fulfilled nor rejected.</li>
        <li><strong>Fulfilled (Resolved):</strong> The operation completed successfully.</li>
        <li><strong>Rejected:</strong> The operation failed.</li>
      </ul>
      <p>Promises solve callback hell by allowing chaining via <code>.then()</code> and <code>.catch()</code>.</p>
    `,
    "Async/Await": `
      <h2>⚡ Async/Await</h2>
      <p><strong>Async/Await</strong> (introduced in ES2017) is syntactic sugar built on top of Promises. It allows you to write asynchronous code that looks and behaves like synchronous code, making it much easier to read and maintain.</p>
      <ul>
        <li><code>async</code>: Placed before a function, it ensures the function always returns a Promise.</li>
        <li><code>await</code>: Placed before a Promise, it pauses the execution of the <code>async</code> function until the Promise resolves or rejects.</li>
      </ul>
    `,

    // Module 5: Express.js
    "What is Express?": `
      <h2>⚡ What is Express.js?</h2>
      <p><strong>Express</strong> is a minimal and flexible Node.js web application framework that provides a robust set of features for web and mobile applications. It is the de facto standard server framework for Node.js.</p>
      <h3>🎯 Key Features</h3>
      <ul>
        <li><strong>Routing:</strong> Define routes based on HTTP methods and URLs.</li>
        <li><strong>Middleware:</strong> Insert functions into the request-handling pipeline.</li>
        <li><strong>Templating:</strong> Easy integration with template engines like Pug or EJS.</li>
      </ul>
    `,
    "Middleware Functions": `
      <h2>⚡ Middleware Functions</h2>
      <p><strong>Middleware</strong> functions are functions that have access to the request object (<code>req</code>), the response object (<code>res</code>), and the <code>next</code> middleware function in the application’s request-response cycle.</p>
      <h3>🎯 What can Middleware do?</h3>
      <ul>
        <li>Execute any code.</li>
        <li>Make changes to the request and the response objects.</li>
        <li>End the request-response cycle (e.g., return a 401 Unauthorized error).</li>
        <li>Call the next middleware function in the stack using <code>next()</code>.</li>
      </ul>
    `
  };

  if (contentMap[topicTitle]) {
    return contentMap[topicTitle];
  }

  // Smart fallback for "vs" topics
  if (topicTitle.toLowerCase().includes(' vs ') || topicTitle.toLowerCase().includes('difference')) {
    const parts = topicTitle.split(/ vs /i);
    const termA = parts[0] ? parts[0].trim() : 'Tech A';
    const termB = parts[1] ? parts[1].trim() : 'Tech B';
    return `
      <h2>⚡ Node.js Comparison: \${termA} vs \${termB}</h2>
      <p>Understanding the difference between <strong>\${termA}</strong> and <strong>\${termB}</strong> is crucial for building performant backend services in \${moduleTitle}.</p>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%; margin: 16px 0;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Comparison Criteria</th><th>\${termA}</th><th>\${termB}</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Blocking vs Non-Blocking</strong></td><td>May block the main event loop if not careful</td><td>Fully asynchronous, non-blocking operations</td></tr>
          <tr><td><strong>Performance</strong></td><td>Slower for high-concurrency I/O</td><td>Optimized for high-concurrency, low-latency I/O</td></tr>
          <tr><td><strong>Use Case</strong></td><td>Legacy codebases or CPU-heavy tasks</td><td>Modern APIs, WebSockets, and database operations</td></tr>
        </tbody>
      </table>
      <h3>🎯 Key Takeaways</h3>
      <p>In the Node.js ecosystem, always prefer <strong>\${termB}</strong> (the non-blocking approach) for I/O operations to prevent starving the single-threaded Event Loop.</p>
    `;
  }

  return `
    <h2>⚡ \${topicTitle}</h2>
    <p><strong>\${topicTitle}</strong> is a core backend development concept covered in <em>\${moduleTitle}</em>.</p>
    
    <h3>🎯 Core Theory</h3>
    <p>In Node.js, this concept directly impacts how your server handles concurrent requests. Because Node.js is single-threaded, improper implementation can lead to blocking the Event Loop, causing the entire server to freeze for all users.</p>
    
    <ul>
      <li><strong>Asynchronous Nature:</strong> Ensure that operations related to this topic utilize libuv's thread pool or non-blocking I/O via Promises/Async Await.</li>
      <li><strong>Memory Management:</strong> Watch out for memory leaks. Since Node runs as a long-lived process (unlike PHP scripts which die after execution), objects left in memory will crash the server (OOM).</li>
    </ul>

    <h3>🔥 Interview Prep: Why is this important?</h3>
    <p>Backend interviewers ask about <strong>\${topicTitle}</strong> to verify you understand Node.js under the hood. They want to ensure you aren't just writing JavaScript, but actually writing scalable, event-driven server code that can handle thousands of concurrent connections.</p>
  `;
}
