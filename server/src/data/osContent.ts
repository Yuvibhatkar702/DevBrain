export function getOsContent(topicTitle: string, moduleTitle: string): string {
  const contentMap: Record<string, string> = {
    // Module 1: Introduction
    "What is Operating System?": `
      <h2>⚡ What is an Operating System?</h2>
      <p>An <strong>Operating System (OS)</strong> is system software that acts as an intermediary between computer hardware and the computer user. It manages computer hardware, software resources, and provides common services for computer programs.</p>
      <h3>🎯 Key Goals</h3>
      <ul>
        <li><strong>Convenience:</strong> Makes the computer convenient to use.</li>
        <li><strong>Efficiency:</strong> Manages resources in an efficient and fair manner.</li>
      </ul>
      <p><em>Examples:</em> Windows, Linux, macOS, Android.</p>
    `,
    "Functions of OS": `
      <h2>⚡ Functions of OS</h2>
      <p>The Operating System is the resource manager of a computer. Its primary functions include:</p>
      <ul>
        <li><strong>Process Management:</strong> Creating, scheduling, and terminating processes.</li>
        <li><strong>Memory Management:</strong> Keeping track of primary memory, allocating and de-allocating memory.</li>
        <li><strong>File Management:</strong> Creating, deleting, and organizing files and directories.</li>
        <li><strong>Device Management:</strong> Managing device drivers and I/O operations.</li>
        <li><strong>Security:</strong> Preventing unauthorized access to programs and data.</li>
      </ul>
    `,
    
    // Module 2: Process Management
    "Process vs Program": `
      <h2>⚡ Process vs Program</h2>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Feature</th><th>Program</th><th>Process</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Nature</strong></td><td>Passive entity (code on disk).</td><td>Active entity (code in execution).</td></tr>
          <tr><td><strong>Lifespan</strong></td><td>Permanent (stored on disk).</td><td>Temporary (exists only during execution).</td></tr>
          <tr><td><strong>Resources</strong></td><td>Does not require CPU or Memory (except disk space).</td><td>Requires CPU, Memory, and I/O resources.</td></tr>
        </tbody>
      </table>
    `,
    "Process States (New, Ready, Running, Wait, Terminated)": `
      <h2>⚡ Process States</h2>
      <p>As a process executes, it changes state. The standard states are:</p>
      <ul>
        <li><strong>New:</strong> The process is being created.</li>
        <li><strong>Ready:</strong> The process is waiting to be assigned to a processor.</li>
        <li><strong>Running:</strong> Instructions are being executed by the CPU.</li>
        <li><strong>Waiting (Blocked):</strong> The process is waiting for some event to occur (e.g., I/O completion).</li>
        <li><strong>Terminated:</strong> The process has finished execution.</li>
      </ul>
    `,
    "Process Control Block (PCB)": `
      <h2>⚡ Process Control Block (PCB)</h2>
      <p>A <strong>PCB</strong> is a data structure maintained by the OS for every process. It contains all the information needed to manage a particular process.</p>
      <h3>🎯 Key Components</h3>
      <ul>
        <li><strong>Process State:</strong> Current state (Ready, Running, etc.).</li>
        <li><strong>Program Counter:</strong> Address of the next instruction to be executed.</li>
        <li><strong>CPU Registers:</strong> Saved state of registers when a context switch occurs.</li>
        <li><strong>Memory Management Information:</strong> Page tables, segment tables.</li>
        <li><strong>Accounting Information:</strong> CPU time used, process ID (PID).</li>
      </ul>
    `,
    
    // Module 3: Threads
    "What is a Thread?": `
      <h2>⚡ What is a Thread?</h2>
      <p>A <strong>Thread</strong> is the basic unit of CPU utilization. It is a lightweight process within a process. A traditional process has a single thread of control, but modern processes can have multiple threads sharing the same memory space.</p>
      <h3>🎯 Benefits of Multithreading</h3>
      <ul>
        <li><strong>Responsiveness:</strong> One thread can handle user interaction while another performs background processing.</li>
        <li><strong>Resource Sharing:</strong> Threads share the memory and resources of the process to which they belong.</li>
        <li><strong>Economy:</strong> Creating and context-switching threads is much faster than doing so for processes.</li>
      </ul>
    `,
    "Process vs Thread": `
      <h2>⚡ Process vs Thread</h2>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Feature</th><th>Process</th><th>Thread</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Definition</strong></td><td>Heavyweight process. An executing program.</td><td>Lightweight process. A segment of a process.</td></tr>
          <tr><td><strong>Memory Sharing</strong></td><td>Isolated memory space.</td><td>Shares memory and data with other threads of the same process.</td></tr>
          <tr><td><strong>Context Switch Time</strong></td><td>Slower.</td><td>Faster.</td></tr>
          <tr><td><strong>Fault Isolation</strong></td><td>If a process crashes, it doesn't affect others.</td><td>If a thread crashes, the entire process might crash.</td></tr>
        </tbody>
      </table>
    `,

    // Module 4: Deadlocks
    "What is Deadlock?": `
      <h2>⚡ What is Deadlock?</h2>
      <p>A <strong>Deadlock</strong> is a situation where a set of processes are blocked because each process is holding a resource and waiting for another resource acquired by some other process.</p>
      <p><em>Analogy:</em> Two cars facing each other on a single-lane bridge. Neither can move until the other backs up, resulting in a stalemate.</p>
    `,
    "Deadlock Conditions": `
      <h2>⚡ Deadlock Characterization (Coffman Conditions)</h2>
      <p>A deadlock can arise if and only if the following four conditions hold simultaneously:</p>
      <ol>
        <li><strong>Mutual Exclusion:</strong> At least one resource must be held in a non-sharable mode.</li>
        <li><strong>Hold and Wait:</strong> A process holding at least one resource is waiting to acquire additional resources held by others.</li>
        <li><strong>No Preemption:</strong> A resource cannot be forcibly taken from a process; it must be released voluntarily.</li>
        <li><strong>Circular Wait:</strong> A set of waiting processes {P0, P1, ..., Pn} must exist such that P0 is waiting for a resource held by P1, P1 is waiting for P2... and Pn is waiting for P0.</li>
      </ol>
    `,

    // Module 5: Memory Management
    "Logical vs Physical Address": `
      <h2>⚡ Logical vs Physical Address</h2>
      <p><strong>Logical Address (Virtual Address):</strong> Generated by the CPU. It is the address perceived by the running program.</p>
      <p><strong>Physical Address:</strong> The actual physical location in the main memory (RAM).</p>
      <p>The <strong>Memory Management Unit (MMU)</strong> is a hardware device that maps logical addresses to physical addresses at runtime.</p>
    `,
    "Paging vs Segmentation": `
      <h2>⚡ Paging vs Segmentation</h2>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Criteria</th><th>Paging</th><th>Segmentation</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Division</strong></td><td>Divides memory into fixed-size blocks (Pages/Frames).</td><td>Divides memory into variable-size blocks (Segments).</td></tr>
          <tr><td><strong>User View</strong></td><td>Invisible to the user. Managed entirely by the OS.</td><td>Visible to the user/programmer (e.g., Code segment, Data segment).</td></tr>
          <tr><td><strong>Fragmentation</strong></td><td>Suffers from Internal Fragmentation.</td><td>Suffers from External Fragmentation.</td></tr>
        </tbody>
      </table>
    `,
    "Virtual Memory & Thrashing": `
      <h2>⚡ Virtual Memory & Thrashing</h2>
      <p><strong>Virtual Memory</strong> is a technique that allows the execution of processes that are not completely in memory. It abstracts main memory into a large, uniform array of storage, separating logical memory from physical memory.</p>
      <p><strong>Thrashing:</strong> A state where a system spends more time swapping pages in and out of memory than actually executing code. This happens when there is not enough physical memory to hold the working sets of all active processes.</p>
    `
  };

  if (contentMap[topicTitle]) {
    return contentMap[topicTitle];
  }

  // Smart fallback for "vs" topics
  if (topicTitle.toLowerCase().includes(' vs ') || topicTitle.toLowerCase().includes('difference')) {
    const parts = topicTitle.split(/ vs /i);
    const termA = parts[0] ? parts[0].trim() : 'Concept A';
    const termB = parts[1] ? parts[1].trim() : 'Concept B';
    return `
      <h2>⚡ OS Comparison: \${termA} vs \${termB}</h2>
      <p>Understanding the difference between <strong>\${termA}</strong> and <strong>\${termB}</strong> is a frequent requirement in technical interviews regarding \${moduleTitle}.</p>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%; margin: 16px 0;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Comparison Criteria</th><th>\${termA}</th><th>\${termB}</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Execution Level</strong></td><td>Typically hardware-assisted or kernel-level</td><td>User-level or software abstraction</td></tr>
          <tr><td><strong>Resource Overhead</strong></td><td>Higher CPU/Memory footprint</td><td>Lightweight processing footprint</td></tr>
          <tr><td><strong>Ideal Use Case</strong></td><td>System stability and process isolation</td><td>High concurrency and rapid switching</td></tr>
        </tbody>
      </table>
      <h3>🎯 Key Takeaways</h3>
      <p>In modern Operating Systems, choosing between <strong>\${termA}</strong> and <strong>\${termB}</strong> depends heavily on your application's requirements for security, isolation, and throughput.</p>
    `;
  }

  return `
    <h2>⚡ \${topicTitle}</h2>
    <p><strong>\${topicTitle}</strong> is a fundamental concept in <em>\${moduleTitle}</em>.</p>
    
    <h3>🎯 Core Concepts & Theory</h3>
    <p>This operating system concept dictates how the kernel manages hardware resources and provides APIs to user-space applications. A deep understanding is required for system programming, performance optimization, and writing secure, concurrent code.</p>
    
    <ul>
      <li><strong>Kernel Interaction:</strong> Often involves system calls (syscalls) to transition from user mode to kernel mode to perform privileged operations.</li>
      <li><strong>Resource Constraints:</strong> Managed tightly by the OS scheduler or memory manager to prevent starvation or resource exhaustion.</li>
    </ul>

    <h3>💡 Real-World Application</h3>
    <p>When you run a multi-threaded web server or allocate large buffers in a database, <strong>\${topicTitle}</strong> is the underlying OS mechanism ensuring that your application doesn't crash the entire machine and shares the CPU fairly with other background tasks.</p>

    <h3>🔥 Interview Prep: Why is this important?</h3>
    <p>Backend engineers and system architects are frequently asked about this to prove they understand what happens "under the hood" of their code. High-level languages hide these details, but when a system scales, ignoring OS fundamentals leads to severe bottlenecks and memory leaks.</p>
  `;
}
