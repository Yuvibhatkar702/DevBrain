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

  async seedPresetSyllabus(userId: string, id: string, presetType: string) {
    const tech: any = await this.findById(userId, id);
    let syllabusData: { module: string; topics: string[] }[] = [];
    let languageExt = 'js';

    if (presetType === 'mongodb') {
      languageExt = 'js';
      syllabusData = [
        {
          module: "Module 1: Introduction to MongoDB",
          topics: [
            "What is MongoDB?", "NoSQL vs SQL", "Why MongoDB?", "Features of MongoDB",
            "Advantages & Disadvantages", "MongoDB Architecture", "BSON", "Collections",
            "Documents", "Databases"
          ]
        },
        {
          module: "Module 2: Installation & Setup",
          topics: [
            "Install MongoDB Community Edition", "MongoDB Compass", "MongoDB Atlas",
            "Mongo Shell (mongosh)", "Connect Local Database", "Connect Atlas Database"
          ]
        },
        {
          module: "Module 3: MongoDB Basics",
          topics: [
            "Database Overview", "Collection Overview", "Document Overview", "ObjectId Deep Dive", "BSON Data Types"
          ]
        },
        {
          module: "Module 4: CRUD Operations",
          topics: [
            "Create - insertOne()", "Create - insertMany()", "Read - find()", "Read - findOne()",
            "Projection in Queries", "Update - updateOne()", "Update - updateMany()", "Update - replaceOne()",
            "Delete - deleteOne()", "Delete - deleteMany()"
          ]
        },
        {
          module: "Module 5: Query Operators",
          topics: [
            "Comparison Operators ($eq, $gt, $gte, $lt, $lte, $ne, $in, $nin)",
            "Logical Operators ($and, $or, $nor, $not)",
            "Element Operators ($exists, $type)",
            "Evaluation Operators ($regex, $text, $where)",
            "Array Operators ($all, $size, $elemMatch)"
          ]
        },
        {
          module: "Module 6: Cursor Methods",
          topics: ["limit()", "skip()", "sort()", "countDocuments()"]
        },
        {
          module: "Module 7: Projection",
          topics: ["Include Fields (1)", "Exclude Fields (0)", "Nested Object Projection"]
        },
        {
          module: "Module 8: Field Update Operators",
          topics: ["$set", "$unset", "$rename", "$inc", "$mul", "$min & $max", "$currentDate"]
        },
        {
          module: "Module 9: Array Update Operators",
          topics: ["$push", "$pull", "$pop", "$addToSet", "$each, $position & $slice"]
        },
        {
          module: "Module 10: Embedded Documents",
          topics: ["Nested Objects", "Nested Arrays", "Updating Nested Fields with Dot Notation"]
        },
        {
          module: "Module 11: Aggregation Framework (Very Important)",
          topics: [
            "aggregate() & Pipeline Architecture", "$match Stage", "$project Stage", "$group Stage",
            "$sort Stage", "$limit & $skip Stages", "$count Stage", "$lookup Stage (Joins)",
            "$unwind Stage", "$facet & $bucket Stages", "$merge Stage"
          ]
        },
        {
          module: "Module 12: Indexing",
          topics: [
            "createIndex() Basics", "Single Field Index", "Compound Index", "Unique Index",
            "Text Index", "Hashed Index", "TTL (Time-To-Live) Index", "Sparse Index", "Wildcard Index"
          ]
        },
        {
          module: "Module 13: Relationships",
          topics: [
            "One-to-One (1:1)", "One-to-Many (1:N)", "Many-to-Many (N:M)",
            "Embedding Data Pattern", "Referencing Data Pattern"
          ]
        },
        {
          module: "Module 14: Data Modeling",
          topics: ["Schema Design Patterns", "Normalization vs Denormalization", "Data Modeling Best Practices"]
        },
        {
          module: "Module 15: Schema Validation",
          topics: ["JSON Schema Validation", "Required Fields", "Validation Rules & $jsonSchema"]
        },
        {
          module: "Module 16: Transactions",
          topics: ["Client Sessions", "ACID Multi-Document Transactions", "Commit Transaction", "Abort Transaction"]
        },
        {
          module: "Module 17: Replication",
          topics: ["Replica Set Architecture", "Primary Node", "Secondary Nodes", "Automatic Failover & Oplog"]
        },
        {
          module: "Module 18: Sharding",
          topics: ["Horizontal Scaling", "Config Servers", "Shard Key Selection", "Router (mongos)"]
        },
        {
          module: "Module 19: Backup & Restore",
          topics: ["mongodump Utility", "mongorestore Utility", "Export JSON (mongoexport)", "Import JSON (mongoimport)"]
        },
        {
          module: "Module 20: Security & Access Control",
          topics: ["Authentication Setup", "Authorization & RBAC Roles", "Creating Users & Passwords"]
        },
        {
          module: "Module 21: Performance Optimization",
          topics: ["explain() Query Plan", "Index Optimization", "Query Optimization", "Slow Query Profiling"]
        },
        {
          module: "Module 22: MongoDB Atlas",
          topics: ["Cluster Creation", "Database User Management", "Network Access & IP Whitelist", "Connection String Config"]
        },
        {
          module: "Module 23: MongoDB Compass",
          topics: ["Collections View", "Visual Query Builder", "Aggregation Pipeline Builder", "Import & Export Tools"]
        },
        {
          module: "Module 24: MongoDB Native Driver with Node.js",
          topics: ["MongoClient & Connection", "CRUD with Native Driver", "Async/Await & Error Handling"]
        },
        {
          module: "Module 25: Mongoose ODM (Most Important)",
          topics: [
            "Installation (npm i mongoose)", "mongoose.connect() Setup", "mongoose.Schema() Definition",
            "mongoose.model() Creation", "CRUD Operations (save, create, find, findById, update, delete)",
            "Built-in & Custom Schema Validation", "Pre & Post Hooks Middleware",
            "Virtual Fields & Methods", "Population (populate())", "Timestamps & Instance/Static Methods"
          ]
        },
        {
          module: "Module 26: File Upload in MongoDB",
          topics: ["Multer Setup", "Store File Path in MongoDB", "Images & PDF Document Metadata"]
        },
        {
          module: "Module 27: Authentication Project",
          topics: ["JWT Integration", "Password Hashing with bcrypt", "User Login & Signup API", "Role-Based Access Control"]
        },
        {
          module: "Module 28: Real-World Projects",
          topics: [
            "Beginner: Student & Employee Database",
            "Intermediate: Library, Hospital & Banking System",
            "Advanced: E-Commerce, Job Portal, Social Media & Municipal Grievance Systems"
          ]
        },
        {
          module: "Module 29: MongoDB Interview Questions",
          topics: [
            "Basics: SQL vs NoSQL, BSON, Collections & Documents",
            "Operators: $set, $push, $pull, $lookup Questions",
            "Aggregation: Grouping, Counting & Joining Collections Questions",
            "Indexing: Why Index? Compound & Text Index Questions",
            "Mongoose: Schema, Model, Validation, Middleware & Populate Questions",
            "Performance: Explain Plan & Query Tuning Questions"
          ]
        },
        {
          module: "Module 30: MERN Stack (MongoDB + Express + Node.js)",
          topics: [
            "Express Server Architecture & Connection", "MVC Architecture Pattern",
            "REST API Endpoints", "Authentication & Authorization (JWT + Cookies)",
            "File Upload, Pagination, Search, Filter & Deployment"
          ]
        }
      ];
    } else if (presetType === 'mysql') {
      languageExt = 'sql';
      syllabusData = [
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
            "CREATE DATABASE", "SHOW DATABASES", "USE DATABASE", "DROP DATABASE",
            "CREATE TABLE", "ALTER TABLE", "DROP TABLE", "RENAME TABLE", "TRUNCATE TABLE", "DESCRIBE TABLE"
          ]
        },
        {
          module: "Module 4: CRUD Operations",
          topics: [
            "Create - INSERT INTO", "Multiple Insert", "Insert From Another Table",
            "Read - SELECT", "DISTINCT", "LIMIT", "Update - UPDATE", "UPDATE Multiple Columns",
            "Delete - DELETE", "DELETE with WHERE"
          ]
        },
        {
          module: "Module 5: Filtering",
          topics: [
            "WHERE Clause", "AND Operator", "OR Operator", "NOT Operator", "BETWEEN Operator",
            "IN Operator", "NOT IN Operator", "LIKE Operator & Wildcards", "IS NULL & IS NOT NULL"
          ]
        },
        {
          module: "Module 6: Sorting & Pagination",
          topics: ["ORDER BY", "ASC & DESC", "LIMIT", "OFFSET"]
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
          module: "Module 11: Date & Time Functions",
          topics: [
            "CURDATE() & NOW()", "CURRENT_TIMESTAMP()", "DATE_ADD() & DATE_SUB()",
            "DATEDIFF()", "YEAR(), MONTH() & DAY()", "HOUR() & MINUTE()"
          ]
        },
        {
          module: "Module 12: Conditional Functions",
          topics: ["IF() Function", "CASE Expression", "IFNULL()", "COALESCE()"]
        },
        {
          module: "Module 13: Joins (Very Important)",
          topics: [
            "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN (Simulation)", "CROSS JOIN",
            "SELF JOIN", "Employee & Department Table Queries", "Student & Customer Orders Queries"
          ]
        },
        {
          module: "Module 14: Subqueries",
          topics: [
            "Single Row Subquery", "Multiple Row Subquery", "Correlated Subquery",
            "Nested Query", "EXISTS Operator", "NOT EXISTS Operator"
          ]
        },
        {
          module: "Module 15: Set Operators",
          topics: ["UNION", "UNION ALL", "INTERSECT (Simulation)", "EXCEPT (Simulation)"]
        },
        {
          module: "Module 16: Views",
          topics: ["CREATE VIEW", "UPDATE VIEW", "DROP VIEW"]
        },
        {
          module: "Module 17: Indexes & Performance",
          topics: [
            "Clustered Index", "Non Clustered Index", "Composite Index", "Unique Index",
            "Full Text Index", "Performance Optimization"
          ]
        },
        {
          module: "Module 18: Constraints",
          topics: ["PRIMARY KEY", "FOREIGN KEY", "UNIQUE Constraint", "CHECK Constraint", "DEFAULT & NOT NULL"]
        },
        {
          module: "Module 19: Database Relationships",
          topics: ["One to One (1:1)", "One to Many (1:N)", "Many to One (N:1)", "Many to Many (M:N)"]
        },
        {
          module: "Module 20: Normalization",
          topics: ["First Normal Form (1NF)", "Second Normal Form (2NF)", "Third Normal Form (3NF)", "BCNF", "Denormalization"]
        },
        {
          module: "Module 21: Transactions",
          topics: ["COMMIT", "ROLLBACK", "SAVEPOINT"]
        },
        {
          module: "Module 22: ACID Properties",
          topics: ["Atomicity", "Consistency", "Isolation Levels", "Durability"]
        },
        {
          module: "Module 23: Stored Procedures",
          topics: ["CREATE PROCEDURE", "CALL Procedure", "IN, OUT & INOUT Parameters", "Variables"]
        },
        {
          module: "Module 24: User-Defined Functions",
          topics: ["CREATE FUNCTION", "Return Values & Deterministic"]
        },
        {
          module: "Module 25: Triggers",
          topics: [
            "BEFORE INSERT", "AFTER INSERT", "BEFORE UPDATE", "AFTER UPDATE", "BEFORE DELETE", "AFTER DELETE"
          ]
        },
        {
          module: "Module 26: Cursors",
          topics: ["Declare Cursor", "Open Cursor", "Fetch Rows", "Close Cursor"]
        },
        {
          module: "Module 27: MySQL Events",
          topics: ["Event Scheduler", "Automatic Background Jobs"]
        },
        {
          module: "Module 28: Common Table Expressions (CTE)",
          topics: ["WITH CTE Clause", "Recursive CTE"]
        },
        {
          module: "Module 29: Window Functions",
          topics: [
            "ROW_NUMBER()", "RANK()", "DENSE_RANK()", "LEAD() & LAG()", "FIRST_VALUE() & LAST_VALUE()"
          ]
        },
        {
          module: "Module 30: JSON in MySQL",
          topics: ["JSON Data Type", "JSON_OBJECT()", "JSON_ARRAY()", "JSON_EXTRACT()"]
        },
        {
          module: "Module 31: Security & User Management",
          topics: ["Creating Users", "Roles Management", "GRANT Privileges", "REVOKE Privileges"]
        },
        {
          module: "Module 32: Backup & Restore",
          topics: ["mysqldump Utility", "Restore Database", "Export & Import CSV/SQL"]
        },
        {
          module: "Module 33: Performance Optimization",
          topics: ["EXPLAIN Command", "Query Optimization", "Index Optimization", "Slow Query Log"]
        },
        {
          module: "Module 34: MySQL with Node.js",
          topics: ["mysql2 Package", "Connection Pool", "CRUD with Node.js", "Prepared Statements", "Transactions & Async/Await"]
        },
        {
          module: "Module 35: MySQL with Java",
          topics: ["JDBC Drivers", "DriverManager & Connection", "PreparedStatement", "ResultSet", "Batch Processing & Transactions"]
        },
        {
          module: "Module 36: Database Design",
          topics: ["ER Diagram", "Schema Design Patterns", "Relationships Mapping", "Naming Conventions"]
        },
        {
          module: "Module 37: Advanced SQL",
          topics: ["Pivot Concept & Case Statements", "Recursive Queries", "Dynamic SQL", "Temporary Tables"]
        },
        {
          module: "Module 38: Interview Questions",
          topics: [
            "SQL Basics & DBMS vs RDBMS", "Primary Key vs Unique Key", "DELETE vs TRUNCATE vs DROP",
            "CHAR vs VARCHAR", "WHERE vs HAVING", "Joins & Self Join Interview Questions",
            "Window Functions & CTE Questions", "Stored Procedure & Trigger Questions"
          ]
        }
      ];
    } else if (presetType === 'node') {
      languageExt = 'ts';
      syllabusData = [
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
    } else {
      // Default / React
      languageExt = 'tsx';
      syllabusData = [
        {
          module: "Phase 1: React Fundamentals",
          topics: [
            "What is React?", "Features of React", "Advantages & Disadvantages", "React Architecture",
            "Virtual DOM", "Real DOM vs Virtual DOM", "Single Page Applications (SPA)", "Setting up React (Vite / CRA)"
          ]
        },
        {
          module: "Phase 2: JSX (JavaScript XML)",
          topics: [
            "JSX Syntax", "Expressions in JSX", "Embedding JavaScript", "JSX Rules", "Fragments", "Conditional Rendering in JSX"
          ]
        },
        {
          module: "Phase 3: Components",
          topics: [
            "Functional Components", "Creating Components", "Reusable Components", "Nested Components",
            "Class Components (Legacy)", "State in Components", "Lifecycle Methods"
          ]
        },
        {
          module: "Phase 4: Props",
          topics: [
            "Passing Props", "Default Props", "Children Props", "Props Destructuring", "Prop Drilling"
          ]
        },
        {
          module: "Phase 5: Hooks",
          topics: [
            "useState", "useEffect", "useContext", "useRef", "useMemo", "useCallback", "useReducer", "Custom Hooks"
          ]
        }
      ];
    }

    function generateContent(topicTitle: string, moduleTitle: string) {
      const cleanTitle = topicTitle.trim();
      const safeName = cleanTitle.toLowerCase().replace(/[^a-z0-9]/g, '_');

      const isSql = presetType === 'mysql';

      return {
        notes: `
          <h2>⚡ ${cleanTitle} — Core Concepts & Practical Guide</h2>
          <p>This section covers <strong>${cleanTitle}</strong> inside <em>${moduleTitle}</em> for building production systems.</p>

          <h3>🎯 Key Takeaways</h3>
          <ul>
            <li><strong>Core Concept:</strong> <code>${cleanTitle}</code> is an essential concept for building scalable, high-performance applications.</li>
            <li><strong>Primary Benefit:</strong> Organizes code structure, prevents unexpected runtime bugs, and ensures optimal execution.</li>
            <li><strong>Best Practice:</strong> Always follow production standards, enforce error handling, and optimize rendering/database performance.</li>
          </ul>

          <h3>💡 Real-World Analogy</h3>
          <p>Think of <strong>${cleanTitle}</strong> like a well-structured blueprint: It ensures that every system component knows exactly what data it needs, when to process, and how to communicate effectively.</p>

          <h3>⚡ How It Works Under The Hood</h3>
          <p>The execution engine optimizes memory allocation and processes <code>${cleanTitle}</code> through optimized low-level execution pipelines.</p>

          <h3>🔥 Common Tricky Interview Questions</h3>
          <p><strong>Q1: What is the main purpose of ${cleanTitle}?</strong><br/>
          <em>Answer:</em> It provides reliable separation of concerns and maintains consistent application state across execution cycles.</p>
          
          <p><strong>Q2: What is the most common bug or pitfall with ${cleanTitle}?</strong><br/>
          <em>Answer:</em> Unhandled async state promises, missing index optimization, or memory leaks due to uncleaned event subscriptions.</p>
        `,
        codeFiles: [{
          name: isSql ? `${safeName}.sql` : `${cleanTitle.replace(/[^a-zA-Z0-9]/g, '')}.${languageExt}`,
          content: isSql ? `-- Production MySQL Query: ${cleanTitle}\n-- Module: ${moduleTitle}\n\nSELECT * FROM users WHERE status = 'active' ORDER BY created_at DESC;` : `// Production Example: ${cleanTitle}\nexport function demo${cleanTitle.replace(/[^a-zA-Z0-9]/g, '')}() {\n  console.log("Executing ${cleanTitle}...");\n}`
        }],
        resources: [
          isSql ? 'https://dev.mysql.com/doc/refman/8.0/en/' : 'https://developer.mozilla.org/en-US/docs/Web/JavaScript'
        ]
      };
    }

    let moduleOrder = 0;
    for (const modItem of syllabusData) {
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

    return { message: `${presetType.toUpperCase()} syllabus imported successfully!` };
  }
}
