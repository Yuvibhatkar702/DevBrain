export function getOopContent(topicTitle: string, moduleTitle: string): string {
  const contentMap: Record<string, string> = {
    // Module 1: Intro
    "What is OOP?": `
      <h2>⚡ What is Object-Oriented Programming (OOP)?</h2>
      <p><strong>OOP</strong> is a programming paradigm based on the concept of "objects," which can contain data (in the form of fields, often known as attributes or properties) and code (in the form of procedures, often known as methods).</p>
      <h3>🎯 Why OOP?</h3>
      <p>The primary goal of OOP is to bind together the data and the functions that operate on them so that no other part of the code can access this data except that function.</p>
      <ul>
        <li><strong>Modularity:</strong> Source code for an object can be written and maintained independently of the source code for other objects.</li>
        <li><strong>Reusability:</strong> If a class already exists, you can reuse it in a different program (Inheritance).</li>
        <li><strong>Pluggability and Debugging:</strong> If a particular object turns out to be problematic, you can simply remove it and plug in a different, working object.</li>
      </ul>
    `,
    "Procedural vs Object-Oriented Programming": `
      <h2>⚡ Procedural vs Object-Oriented Programming</h2>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Feature</th><th>Procedural Programming (e.g., C)</th><th>Object-Oriented Programming (e.g., Java)</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Focus</strong></td><td>Focuses on functions and procedures (actions).</td><td>Focuses on data and objects (entities).</td></tr>
          <tr><td><strong>Data Security</strong></td><td>Data is global and less secure. Functions freely access global data.</td><td>Data is hidden (encapsulated) and tightly coupled with methods. Highly secure.</td></tr>
          <tr><td><strong>Modularity</strong></td><td>Poor modularity for large projects.</td><td>High modularity, easier to manage large codebases.</td></tr>
          <tr><td><strong>Overloading</strong></td><td>Not typically supported.</td><td>Method and constructor overloading are fundamental.</td></tr>
        </tbody>
      </table>
    `,

    // Module 2: Classes & Objects
    "Class": `
      <h2>⚡ What is a Class?</h2>
      <p>A <strong>Class</strong> is a blueprint or a template from which objects are created. It is a logical entity that does not consume any memory space when it is created. It defines the state (variables) and behavior (methods) that the objects of the class will have.</p>
      <h3>💡 Analogy</h3>
      <p>Think of a class as an architectural blueprint for a house. The blueprint itself is not a physical house, but it defines how the house should be built.</p>
    `,
    "Object": `
      <h2>⚡ What is an Object?</h2>
      <p>An <strong>Object</strong> is a real-world entity that has a state and behavior. It is an instance of a class. When an object is created using the <code>new</code> keyword in Java, memory is allocated on the heap.</p>
      <h3>💡 Analogy</h3>
      <p>If the class is the blueprint for a house, the Object is the actual physical house built from that blueprint. You can build multiple houses (objects) from the same blueprint (class).</p>
    `,

    // Module 3: Four Pillars of OOP
    "Encapsulation": `
      <h2>⚡ Encapsulation</h2>
      <p><strong>Encapsulation</strong> is the mechanism of wrapping the data (variables) and code acting on the data (methods) together as a single unit (like a capsule). It restricts direct access to some of an object's components.</p>
      <h3>🎯 How to achieve it in Java:</h3>
      <ol>
        <li>Declare the variables of a class as <code>private</code>.</li>
        <li>Provide public <code>getter</code> and <code>setter</code> methods to modify and view the variables values.</li>
      </ol>
      <h3>🎯 Benefits:</h3>
      <p>Data Hiding, increased security, and it allows you to make a class read-only or write-only.</p>
    `,
    "Abstraction": `
      <h2>⚡ Abstraction</h2>
      <p><strong>Abstraction</strong> is the process of hiding the complex implementation details from the user and showing only the essential features of the object.</p>
      <h3>🎯 How to achieve it in Java:</h3>
      <ul>
        <li><strong>Abstract Classes:</strong> Partial abstraction (0 to 100%). Can have both abstract and non-abstract methods.</li>
        <li><strong>Interfaces:</strong> Full abstraction (100% until Java 8 default methods). Blueprint of a class.</li>
      </ul>
      <p><em>Example:</em> When you press the brake pedal in a car, the car stops. You don't need to know the complex internal hydraulic mechanisms that cause the brakes to apply.</p>
    `,
    "Inheritance": `
      <h2>⚡ Inheritance</h2>
      <p><strong>Inheritance</strong> is a mechanism in which one object acquires all the properties and behaviors of a parent object. It represents an IS-A relationship.</p>
      <h3>🎯 Why use Inheritance?</h3>
      <ul>
        <li><strong>Code Reusability:</strong> You can reuse methods and fields of the parent class.</li>
        <li><strong>Method Overriding:</strong> Enables runtime polymorphism.</li>
      </ul>
      <p><em>Note:</em> Java does NOT support multiple inheritance through classes (to avoid the Diamond Problem), but it does support it through Interfaces.</p>
    `,
    "Polymorphism": `
      <h2>⚡ Polymorphism</h2>
      <p><strong>Polymorphism</strong> means "many forms". It allows us to perform a single action in different ways. In OOP, it allows you to define one interface and have multiple implementations.</p>
      <h3>🎯 Types of Polymorphism:</h3>
      <ul>
        <li><strong>Compile-time (Static):</strong> Achieved through <strong>Method Overloading</strong>. The compiler knows which method to call based on method signatures.</li>
        <li><strong>Runtime (Dynamic):</strong> Achieved through <strong>Method Overriding</strong>. A subclass provides a specific implementation of a method that is already provided by its parent class. The JVM determines which method to call at runtime.</li>
      </ul>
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
      <h2>⚡ OOP Comparison: \${termA} vs \${termB}</h2>
      <p>Understanding the difference between <strong>\${termA}</strong> and <strong>\${termB}</strong> is a frequent requirement in Java/OOP interviews.</p>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%; margin: 16px 0;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Comparison Criteria</th><th>\${termA}</th><th>\${termB}</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Resolution Time</strong></td><td>Often resolved at compile time or class loading</td><td>Often resolved at runtime via dynamic dispatch</td></tr>
          <tr><td><strong>Flexibility</strong></td><td>More rigid, strict typing rules</td><td>Highly flexible and polymorphic</td></tr>
          <tr><td><strong>Use Case</strong></td><td>When implementation details are known internally</td><td>When providing a public API or contract to other classes</td></tr>
        </tbody>
      </table>
      <h3>🎯 Key Takeaways</h3>
      <p>Good software design requires knowing when to use <strong>\${termA}</strong> for strict, performant code versus <strong>\${termB}</strong> for decoupled, maintainable architecture.</p>
    `;
  }

  return `
    <h2>⚡ \${topicTitle}</h2>
    <p><strong>\${topicTitle}</strong> is an essential object-oriented programming concept covered in <em>\${moduleTitle}</em>.</p>
    
    <h3>🎯 Core Theory</h3>
    <p>In Java and other modern OOP languages, understanding this principle is vital for writing clean, modular, and DRY (Don't Repeat Yourself) code. It dictates how objects maintain state, expose behaviors, and interact with other objects in the heap.</p>
    
    <ul>
      <li><strong>Design Impact:</strong> Improper use can lead to tightly coupled code (spaghetti code), whereas correct application yields SOLID architecture.</li>
      <li><strong>Memory Management:</strong> Be aware of how this concept affects the Stack (method execution, primitives) and the Heap (object allocation, garbage collection).</li>
    </ul>

    <h3>🔥 Interview Prep: Why is this important?</h3>
    <p>When interviewers ask about <strong>\${topicTitle}</strong>, they want to see if you can design scalable enterprise applications. Anyone can write a single script, but architecting a system with hundreds of classes requires mastery of OOP fundamentals to avoid technical debt.</p>
  `;
}
