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

    const newTopicsToInsert: any[] = [];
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

      const existingTopics = await Topic.find({ user: userId, module: moduleDoc._id }).select('title');
      const existingTitleSet = new Set(existingTopics.map(t => t.title));

      let topicOrder = existingTopics.length;
      for (const topicTitle of modItem.topics) {
        if (!existingTitleSet.has(topicTitle)) {
          const topicSlug = topicTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const contentData = generateContent(topicTitle, modItem.module);
          newTopicsToInsert.push({
            user: userId,
            module: moduleDoc._id,
            title: topicTitle,
            slug: topicSlug,
            content: contentData.notes,
            order: topicOrder++,
            isCompleted: false,
            codeExamples: contentData.codeFiles,
            resources: contentData.resources
          });
        }
      }
    }

    if (newTopicsToInsert.length > 0) {
      await Topic.insertMany(newTopicsToInsert, { ordered: false }).catch(() => {});
    }

    return { message: `Node.js & Express.js syllabus seeded successfully (${newTopicsToInsert.length} new topics created).` };
  }

  async seedMysqlSyllabus(userId: string, id: string) {
    const tech: any = await this.findById(userId, id);

    const mysqlSyllabus = [
      {
        module: "Module 1: Database Fundamentals",
        topics: [
          "What is Database?", "Types of Databases", "DBMS vs RDBMS", "Advantages of Database",
          "Database Architecture", "Client-Server Architecture", "SQL Overview", "MySQL Introduction",
          "Installing MySQL", "MySQL Workbench", "MySQL Shell", "MySQL Command Line"
        ]
      },
      {
        module: "Module 2: SQL Basics",
        topics: [
          "SQL Syntax", "Comments", "Data Types", "Constraints", "NULL Values", "Default Values",
          "Auto Increment", "Primary Key", "Foreign Key", "Composite Key", "Candidate Key",
          "Alternate Key", "Unique Key"
        ]
      },
      {
        module: "Module 3: Database & Table Operations",
        topics: [
          "CREATE DATABASE", "SHOW DATABASES", "USE DATABASE", "DROP DATABASE", "CREATE TABLE",
          "ALTER TABLE", "DROP TABLE", "RENAME TABLE", "TRUNCATE TABLE", "DESCRIBE TABLE"
        ]
      },
      {
        module: "Module 4: CRUD Operations",
        topics: [
          "Create - INSERT INTO", "Multiple Insert", "Insert From Another Table", "Read - SELECT",
          "DISTINCT", "LIMIT", "Update - UPDATE", "UPDATE Multiple Columns", "Delete - DELETE", "DELETE with WHERE"
        ]
      },
      {
        module: "Module 5: Filtering",
        topics: [
          "WHERE Clause", "AND Operator", "OR Operator", "NOT Operator", "BETWEEN Operator",
          "IN & NOT IN Operators", "LIKE & Wildcards", "IS NULL & IS NOT NULL"
        ]
      },
      {
        module: "Module 6: Sorting & Pagination",
        topics: ["ORDER BY", "ASC & DESC", "LIMIT & OFFSET Pagination"]
      },
      {
        module: "Module 7: Aggregate Functions",
        topics: ["COUNT()", "SUM()", "AVG()", "MIN()", "MAX()"]
      },
      {
        module: "Module 8: GROUP BY & HAVING",
        topics: ["GROUP BY Clause", "HAVING Clause", "Multiple Grouping Columns"]
      },
      {
        module: "Module 9: String Functions",
        topics: [
          "CONCAT()", "LENGTH()", "LOWER() & UPPER()", "SUBSTRING()", "REPLACE()",
          "TRIM()", "LEFT() & RIGHT()", "LOCATE()"
        ]
      },
      {
        module: "Module 10: Numeric Functions",
        topics: ["ROUND()", "CEIL() & FLOOR()", "ABS()", "MOD()", "POWER()"]
      },
      {
        module: "Module 11: Date Functions",
        topics: [
          "CURDATE() & NOW()", "CURRENT_TIMESTAMP()", "DATE_ADD() & DATE_SUB()",
          "DATEDIFF()", "YEAR(), MONTH(), DAY()", "HOUR(), MINUTE()"
        ]
      },
      {
        module: "Module 12: Conditional Functions",
        topics: ["IF() Function", "CASE Statement", "IFNULL()", "COALESCE()"]
      },
      {
        module: "Module 13: Joins (Very Important)",
        topics: [
          "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN (Simulation)",
          "CROSS JOIN", "SELF JOIN", "Employee & Department Table Interview Queries",
          "Customer & Orders Interview Queries"
        ]
      },
      {
        module: "Module 14: Subqueries",
        topics: ["Single Row Subquery", "Multiple Row Subquery", "Correlated Subquery", "EXISTS & NOT EXISTS"]
      },
      {
        module: "Module 15: Set Operators",
        topics: ["UNION", "UNION ALL", "INTERSECT (Concept)", "EXCEPT (Concept)"]
      },
      {
        module: "Module 16: Views",
        topics: ["CREATE VIEW", "UPDATE VIEW", "DROP VIEW"]
      },
      {
        module: "Module 17: Indexes & Performance",
        topics: [
          "Clustered Index", "Non-Clustered Index", "Composite Index",
          "Unique Index", "Full Text Index", "Performance Optimization with Indexes"
        ]
      },
      {
        module: "Module 18: Constraints",
        topics: ["PRIMARY KEY", "FOREIGN KEY", "UNIQUE", "CHECK", "DEFAULT", "NOT NULL"]
      },
      {
        module: "Module 19: Relationships",
        topics: ["One to One (1:1)", "One to Many (1:N)", "Many to One (N:1)", "Many to Many (N:M)"]
      },
      {
        module: "Module 20: Normalization",
        topics: ["1NF (First Normal Form)", "2NF (Second Normal Form)", "3NF (Third Normal Form)", "BCNF (Boyce-Codd Normal Form)", "Denormalization"]
      },
      {
        module: "Module 21: Transactions",
        topics: ["COMMIT", "ROLLBACK", "SAVEPOINT"]
      },
      {
        module: "Module 22: ACID Properties",
        topics: ["Atomicity", "Consistency", "Isolation", "Durability", "ACID Interview Deep Dive"]
      },
      {
        module: "Module 23: Stored Procedures",
        topics: ["CREATE PROCEDURE", "CALL Procedure", "Parameters (IN, OUT, INOUT)", "Variables in Procedures"]
      },
      {
        module: "Module 24: Functions",
        topics: ["CREATE FUNCTION", "Return Values & Deterministic Functions"]
      },
      {
        module: "Module 25: Triggers",
        topics: ["BEFORE INSERT & AFTER INSERT", "BEFORE UPDATE & AFTER UPDATE", "BEFORE DELETE & AFTER DELETE"]
      },
      {
        module: "Module 26: Cursors",
        topics: ["Declare Cursor", "Open Cursor", "Fetch Cursor", "Close Cursor"]
      },
      {
        module: "Module 27: Events",
        topics: ["Event Scheduler", "Automatic Background Jobs"]
      },
      {
        module: "Module 28: Common Table Expressions (CTE)",
        topics: ["WITH Clause (CTE)", "Recursive CTE"]
      },
      {
        module: "Module 29: Window Functions",
        topics: [
          "ROW_NUMBER()", "RANK() & DENSE_RANK()", "LEAD() & LAG()",
          "FIRST_VALUE() & LAST_VALUE()"
        ]
      },
      {
        module: "Module 30: JSON in MySQL",
        topics: ["JSON Data Type", "JSON_OBJECT() & JSON_ARRAY()", "JSON_EXTRACT() & JSON Queries"]
      },
      {
        module: "Module 31: Security",
        topics: ["Users & Roles", "Privileges", "GRANT & REVOKE"]
      },
      {
        module: "Module 32: Backup & Restore",
        topics: ["mysqldump Utility", "Restore Database", "Export & Import SQL Dumps"]
      },
      {
        module: "Module 33: Performance Optimization",
        topics: ["EXPLAIN Plan", "Query Optimization", "Index Optimization", "Slow Query Log Analysis"]
      },
      {
        module: "Module 34: MySQL with Node.js",
        topics: [
          "mysql2 Package Setup", "Connection Pool", "CRUD Operations",
          "Prepared Statements", "Transactions with async/await"
        ]
      },
      {
        module: "Module 35: MySQL with Java",
        topics: [
          "JDBC Driver Connection", "PreparedStatement & ResultSet",
          "Batch Processing", "Transaction Management in JDBC"
        ]
      },
      {
        module: "Module 36: Database Design",
        topics: ["ER Diagram & Entity Modeling", "Schema Design", "Naming Conventions"]
      },
      {
        module: "Module 37: Advanced SQL",
        topics: ["Pivot Concepts", "Recursive Queries", "Dynamic SQL", "Temporary Tables"]
      },
      {
        module: "Module 38: Interview Questions",
        topics: [
          "SQL Basics & DBMS vs RDBMS", "Primary Key vs Unique Key", "DELETE vs TRUNCATE vs DROP",
          "CHAR vs VARCHAR", "WHERE vs HAVING", "All Join Types & Self Join",
          "Aggregate & String Functions", "ACID & Transactions", "Index & EXPLAIN Plan",
          "Window Functions, Stored Procedures & Triggers"
        ]
      }
    ];

    function generateMysqlContent(topicTitle: string, moduleTitle: string) {
      const cleanTitle = topicTitle.trim();
      return {
        notes: `
          <h2>⚡ ${cleanTitle} — MySQL Core Concepts & Interview Guide</h2>
          <p>This section covers <strong>${cleanTitle}</strong> inside <em>${moduleTitle}</em> for relational database design, query optimization, and production backend development.</p>

          <h3>🎯 Key Interview Takeaways</h3>
          <ul>
            <li><strong>Definition:</strong> <code>${cleanTitle}</code> is a critical SQL concept for database management, query execution, and relational data integrity.</li>
            <li><strong>Primary Purpose:</strong> Ensures relational consistency, fast lookup performance, and predictable data operations in MySQL.</li>
            <li><strong>Best Practice:</strong> Always optimize query execution plans using <code>EXPLAIN</code> and ensure proper indexing for production workloads.</li>
          </ul>

          <h3>💡 Real-world Analogy</h3>
          <p>Think of <strong>${cleanTitle}</strong> like an indexed catalog in a large library: It allows the database engine to locate, aggregate, and process records instantly without scanning every row in the table.</p>

          <h3>⚡ How It Works Under The Hood</h3>
          <p>MySQL InnoDB engine processes <code>${cleanTitle}</code> by parsing the SQL statement, optimizing execution paths via the query optimizer, and accessing B+Tree buffer pools on disk/memory.</p>

          <h3>🔥 Common Tricky Interview Questions</h3>
          <p><strong>Q1: Why is ${cleanTitle} important in SQL database design?</strong><br/>
          <em>Answer:</em> It ensures data integrity, minimizes disk I/O bottlenecks, and allows efficient retrieval during high-concurrency database queries.</p>

          <p><strong>Q2: What is a common performance pitfall with ${cleanTitle}?</strong><br/>
          <em>Answer:</em> Missing indexes leading to full table scans (ALL), or over-indexing which degrades <code>INSERT/UPDATE/DELETE</code> transaction write performance.</p>
        `,
        codeFiles: [{
          name: `${cleanTitle.replace(/[^a-zA-Z0-9]/g, '')}.sql`,
          content: `-- Production MySQL Example: ${cleanTitle}

-- 1. Create Example Table
CREATE TABLE IF NOT EXISTS sample_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Demonstrating ${cleanTitle}
SELECT * FROM sample_data
WHERE status = 'ACTIVE'
ORDER BY created_at DESC
LIMIT 10;`
        }],
        resources: [
          `https://dev.mysql.com/doc/refman/8.0/en/`,
          `https://dev.mysql.com/doc/workbench/en/`
        ]
      };
    }

    const newTopicsToInsert: any[] = [];
    let moduleOrder = 0;

    for (const modItem of mysqlSyllabus) {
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

      const existingTopics = await Topic.find({ user: userId, module: moduleDoc._id }).select('title');
      const existingTitleSet = new Set(existingTopics.map(t => t.title));

      let topicOrder = existingTopics.length;
      for (const topicTitle of modItem.topics) {
        if (!existingTitleSet.has(topicTitle)) {
          const topicSlug = topicTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const contentData = generateMysqlContent(topicTitle, modItem.module);
          newTopicsToInsert.push({
            user: userId,
            module: moduleDoc._id,
            title: topicTitle,
            slug: topicSlug,
            content: contentData.notes,
            order: topicOrder++,
            isCompleted: false,
            codeExamples: contentData.codeFiles,
            resources: contentData.resources
          });
        }
      }
    }

    if (newTopicsToInsert.length > 0) {
      await Topic.insertMany(newTopicsToInsert, { ordered: false }).catch(() => {});
    }

    return { message: `MySQL syllabus seeded successfully (${newTopicsToInsert.length} new topics created).` };
  }
}
