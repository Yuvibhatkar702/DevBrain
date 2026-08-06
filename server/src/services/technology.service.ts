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

    // Auto-sync missing Node.js modules (like Module 41: Interview Topics)
    if (tech.name && (tech.name.toLowerCase().includes('node') || tech.name.toLowerCase().includes('express'))) {
      const module41 = await Module.findOne({ technology: id, title: 'Module 41: Interview Topics' });
      if (!module41) {
        await this.seedNodeSyllabus(userId, id);
      }
    }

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

  async seedNodeSyllabus(userId: string, id: string) {
    const tech: any = await this.findById(userId, id);

    const nodeExpressSyllabus = [
      {
        module: "Module 1: JavaScript Prerequisites",
        topics: [
          "Variables (var, let, const)", "Data Types", "Operators", "Functions", "Arrow Functions",
          "Scope & Hoisting", "Closures", "Objects", "Arrays", "Array Methods (map, filter, reduce, find, forEach)",
          "Destructuring", "Spread Operator", "Rest Operator", "Template Literals", "Optional Chaining",
          "Nullish Coalescing", "Classes", "Modules (Import/Export)"
        ]
      },
      {
        module: "Module 2: ES6+",
        topics: [
          "let vs var", "const", "Arrow Functions", "Default Parameters", "Template Literals",
          "Destructuring", "Rest Operator", "Spread Operator", "Object Shorthand", "Promises",
          "Async Await", "Dynamic Import"
        ]
      },
      {
        module: "Module 3: Node.js Basics",
        topics: [
          "What is Node.js", "History & Why Node.js", "V8 Engine", "Event Driven Architecture",
          "Single Thread & Event Loop", "Non Blocking I/O", "REPL", "Installing Node.js", "npm, npx & package.json"
        ]
      },
      {
        module: "Module 4: Node Modules",
        topics: [
          "Built-in Modules (fs, path, os, events, crypto, http, stream, process, buffer)",
          "External Modules (express, mongoose, dotenv, cors, bcrypt, jwt, multer, nodemailer)"
        ]
      },
      {
        module: "Module 5: File System",
        topics: [
          "Read File", "Write File", "Append File", "Delete File", "Rename File", "Streams & Buffers"
        ]
      },
      {
        module: "Module 6: Event Loop",
        topics: [
          "Call Stack", "Callback Queue", "Microtask Queue", "Event Loop Execution Order",
          "setTimeout & setInterval", "process.nextTick() vs setImmediate()", "Explain Event Loop with Diagram & Phases"
        ]
      },
      {
        module: "Module 7: Callbacks",
        topics: ["Callback Function", "Callback Hell & Solutions"]
      },
      {
        module: "Module 8: Promises",
        topics: [
          "Promise States & Chaining", "then(), catch(), finally()", "Promise.all()", "Promise.race()",
          "Promise.any()", "Promise.allSettled()"
        ]
      },
      {
        module: "Module 9: Async Await",
        topics: ["async & await Keywords", "Error Handling in Async Await"]
      },
      {
        module: "Module 10: Error Handling",
        topics: ["try catch & throw", "Custom Error Class", "Centralized Error Middleware"]
      },
      {
        module: "Module 11: HTTP Module",
        topics: ["Create HTTP Server", "Routes & Request/Response Objects", "HTTP Status Codes"]
      },
      {
        module: "Module 12: Express.js Basics",
        topics: [
          "Express Installation & Setup", "Create Express Server", "Express Architecture & Middleware Pipeline",
          "Request & Response Methods"
        ]
      },
      {
        module: "Module 13: Routing",
        topics: [
          "HTTP Verbs (GET, POST, PUT, PATCH, DELETE)", "Dynamic Routes & Route Parameters (req.params)",
          "Query Parameters (req.query)"
        ]
      },
      {
        module: "Module 14: Middleware",
        topics: [
          "Application Middleware", "Router Middleware", "Third Party Middleware (Morgan, Helmet, CORS, Compression)",
          "Custom Middleware", "Error Handling Middleware"
        ]
      },
      {
        module: "Module 15: REST API",
        topics: [
          "CRUD Operations", "HTTP Status Codes Standards", "REST Architecture Principles",
          "JSON Response Structure", "API Design Best Practices"
        ]
      },
      {
        module: "Module 16: Express Router",
        topics: ["Create express.Router()", "Nested Routes", "Modular Routing Architecture"]
      },
      {
        module: "Module 17: Environment Variables",
        topics: ["dotenv Setup", ".env File & Production Secrets", "Environment Specific Configuration"]
      },
      {
        module: "Module 18: MongoDB",
        topics: [
          "Database Basics (NoSQL vs SQL)", "Collections & Documents", "CRUD Queries in MongoDB",
          "Aggregation Pipeline", "Indexes & Query Performance"
        ]
      },
      {
        module: "Module 19: Mongoose",
        topics: [
          "Schema & Model Definition", "Validation Rules", "Virtual Properties", "Populate & Relationships",
          "Pre & Post Hooks", "Instance & Static Methods"
        ]
      },
      {
        module: "Module 20: Authentication",
        topics: [
          "JWT (JSON Web Tokens)", "Password Hashing with bcrypt", "Login & Signup API",
          "Refresh Token Rotation", "Authorization & Protected Routes"
        ]
      },
      {
        module: "Module 21: File Upload",
        topics: ["Multer & Disk Storage", "Cloudinary Image Upload", "PDF & Document Upload API"]
      },
      {
        module: "Module 22: Email Service",
        topics: ["Nodemailer Setup & SMTP", "OTP Email Generation", "Forgot Password & Reset Token Flow"]
      },
      {
        module: "Module 23: Validation",
        topics: ["express-validator", "Joi Validation", "Zod Schema Validation"]
      },
      {
        module: "Module 24: Security",
        topics: [
          "Helmet Headers Protection", "CORS Configuration", "Rate Limiting (express-rate-limit)",
          "Preventing XSS & CSRF", "NoSQL Injection Prevention & Sanitization"
        ]
      },
      {
        module: "Module 25: Logging",
        topics: ["Morgan HTTP Logging", "Winston Logger Setup"]
      },
      {
        module: "Module 26: Caching",
        topics: ["Redis In-Memory Caching", "Memory Cache Strategies"]
      },
      {
        module: "Module 27: Socket.io",
        topics: ["Realtime WebSockets Concept", "Realtime Chat Application", "Typing Indicator & Online Users", "Realtime Notifications"]
      },
      {
        module: "Module 28: Streams",
        topics: ["Readable & Writable Streams", "Duplex & Transform Streams", "Stream Piping (.pipe())"]
      },
      {
        module: "Module 29: Child Process",
        topics: ["spawn() vs fork()", "exec() vs execFile()"]
      },
      {
        module: "Module 30: Cluster & Multithreading",
        topics: ["Node Cluster Module", "Worker Threads (worker_threads)", "Load Balancing Worker Processes"]
      },
      {
        module: "Module 31: Performance",
        topics: ["Response Compression (gzip)", "Lazy Loading & Memory Leak Prevention", "Profiling & Optimization"]
      },
      {
        module: "Module 32: Testing",
        topics: ["Jest Framework Setup", "Supertest API Testing", "Unit Testing & Integration Testing"]
      },
      {
        module: "Module 33: API Documentation",
        topics: ["Swagger & OpenAPI Spec", "Postman Collections Setup"]
      },
      {
        module: "Module 34: Deployment",
        topics: ["Render & Railway Deployment", "Docker & AWS EC2 Deployment", "Nginx Reverse Proxy & PM2 Setup"]
      },
      {
        module: "Module 35: CI/CD",
        topics: ["GitHub Actions Automation", "Docker Automated Pipeline"]
      },
      {
        module: "Module 36: Microservices",
        topics: ["API Gateway Architecture", "Message Queues (RabbitMQ & Kafka)"]
      },
      {
        module: "Module 37: Docker",
        topics: ["Dockerfile & Docker Image", "Container Management & Volumes", "Docker Compose Setup"]
      },
      {
        module: "Module 38: Architecture",
        topics: ["MVC Architecture Pattern", "Repository Pattern & Clean Architecture"]
      },
      {
        module: "Module 39: Design Patterns",
        topics: ["Singleton Pattern", "Factory Pattern", "Observer Pattern (EventEmitter)", "Dependency Injection"]
      },
      {
        module: "Module 40: Advanced Express & DB Patterns",
        topics: [
          "Advanced Rate Limiting & Security", "Cursor & Offset Pagination", "Sorting, Filtering & Search API",
          "MongoDB Transactions (ACID)", "Aggregation Pipelines & Bulk Inserts"
        ]
      },
      {
        module: "Module 41: Interview Topics",
        topics: [
          "Node.js Architecture", "Event Loop", "Thread Pool", "Buffer", "Streams", "Cluster",
          "Worker Threads", "CommonJS vs ES Modules", "Middleware", "JWT", "Cookies vs Sessions",
          "Authentication vs Authorization", "REST API Design", "CORS", "Rate Limiting",
          "MVC Architecture", "Error Handling", "MongoDB Indexing", "Aggregation Pipeline",
          "Mongoose Populate", "Transactions", "File Upload", "WebSockets", "Redis", "PM2", "Docker"
        ]
      }
    ];

    function generateContent(topicTitle: string, moduleTitle: string) {
      const cleanTitle = topicTitle.trim();
      return {
        notes: `
          <h2>⚡ ${cleanTitle} — Core Concepts & Interview Guide</h2>
          <p>This module section covers <strong>${cleanTitle}</strong> inside <em>${moduleTitle}</em> for building production-grade Node.js and Express backend services.</p>

          <h3>🎯 Key Interview Takeaways</h3>
          <ul>
            <li><strong>Definition:</strong> <code>${cleanTitle}</code> is a fundamental building block in modern Node.js/Express backend architecture.</li>
            <li><strong>Primary Benefit:</strong> Enables high throughput, asynchronous non-blocking performance, and clean modular code separation.</li>
            <li><strong>Best Practice:</strong> Always handle errors gracefully, avoid blocking the main Event Loop thread, and enforce strict input validation & security headers.</li>
          </ul>

          <h3>💡 Real-world Analogy</h3>
          <p>Think of <strong>${cleanTitle}</strong> like a specialized department in a high-speed restaurant kitchen: It takes requests off the main queue, processes data concurrently, and delivers responses without making customers wait in line.</p>

          <h3>⚡ How It Works Under The Hood</h3>
          <p>Node.js uses the <strong>Libuv thread pool</strong> and V8 engine to offload asynchronous tasks like I/O, file access, and network requests. When <code>${cleanTitle}</code> executes, Node queues the callback onto the Event Loop for non-blocking execution.</p>

          <h3>🔥 Common Tricky Interview Questions</h3>
          <p><strong>Q1: What is the significance of ${cleanTitle} in a Node.js Express backend?</strong><br/>
          <em>Answer:</em> It ensures asynchronous scalability, maintains CPU efficiency, and allows handling thousands of concurrent connections on a single thread.</p>
          
          <p><strong>Q2: What is the most common bug or pitfall when using ${cleanTitle}?</strong><br/>
          <em>Answer:</em> Unhandled promise rejections, memory leaks from improper event listener cleanup, or blocking the single thread with synchronous CPU-intensive computations.</p>
        `,
        codeFiles: [{
          name: `${cleanTitle.replace(/[^a-zA-Z0-9]/g, '')}.ts`,
          content: `import express, { Request, Response } from 'express';

// Production Example: ${cleanTitle}
export function handle${cleanTitle.replace(/[^a-zA-Z0-9]/g, '')}(req: Request, res: Response) {
  try {
    console.log('Processing request for ${cleanTitle}...');
    return res.status(200).json({
      success: true,
      message: 'Successfully executed ${cleanTitle}',
      data: { topic: '${cleanTitle}', timestamp: new Date() }
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
}`
        }],
        resources: [
          `https://nodejs.org/docs/latest/api/`,
          `https://expressjs.com/en/4x/api.html`,
          `https://mongoosejs.com/docs/api.html`
        ]
      };
    }

    let moduleOrder = 0;
    for (const modItem of nodeExpressSyllabus) {
      let moduleDoc = await Module.findOne({
        user: userId,
        technology: tech._id,
        title: modItem.module
      });

      if (!moduleDoc) {
        const moduleSlug = modItem.module.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        moduleDoc = await Module.create({
          user: userId,
          technology: tech._id,
          title: modItem.module,
          slug: moduleSlug,
          order: moduleOrder++,
        });
      }

      let topicOrder = 0;
      for (const topicTitle of modItem.topics) {
        const topicSlug = topicTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const existingTopic = await Topic.findOne({
          user: userId,
          module: moduleDoc._id,
          title: topicTitle
        });

        if (!existingTopic) {
          const contentData = generateContent(topicTitle, modItem.module);
          await Topic.create({
            user: userId,
            module: moduleDoc._id,
            title: topicTitle,
            slug: topicSlug,
            content: contentData.notes,
            order: topicOrder++,
            isCompleted: false,
            codeExamples: contentData.codeFiles as any,
            resources: contentData.resources
          });
        }
      }
    }

    return { message: 'Node.js & Express.js syllabus seeded successfully' };
  }
}
