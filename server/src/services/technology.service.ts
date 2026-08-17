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

  async getFullSubjectData(userId: string, id: string) {
    const tech: any = await this.findById(userId, id);
    const modules = await Module.find({ technology: id, user: userId }).sort({ order: 1 }).lean();
    const moduleIds = modules.map((m: any) => m._id);
    const topics = await Topic.find({ module: { $in: moduleIds }, user: userId }).sort({ order: 1 }).lean();

    const moduleMap = new Map();
    modules.forEach((m: any) => moduleMap.set(m._id.toString(), m.title));

    const mappedTopics = topics.map((t: any) => ({
      id: t._id,
      phase: moduleMap.get(t.module.toString()) || 'General Topics',
      moduleId: t.module,
      title: t.title,
      completed: t.isCompleted,
      notes: t.content,
      codeFiles: t.codeExamples,
      references: t.resources
    }));

    return {
      id: tech._id,
      name: tech.name,
      color: tech.color || 'bg-indigo-600',
      iconType: tech.icon || 'folder',
      phases: modules.map((m: any) => ({ id: m._id, name: m.title })),
      topics: mappedTopics
    };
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

    if (presetType === 'mysql') {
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
    } else if (presetType === 'oop') {
      languageExt = 'java';
      syllabusData = [
        {
          module: "Module 1: Introduction",
          topics: ["What is OOP?", "Procedural vs Object-Oriented Programming", "Advantages of OOP", "Real-world examples"]
        },
        {
          module: "Module 2: Classes & Objects",
          topics: ["Class", "Object", "Instance Variable", "Local Variable", "Static Variable", "Methods", "Constructors", "Constructor Overloading"]
        },
        {
          module: "Module 3: Four Pillars of OOP",
          topics: [
            "Encapsulation", "Data Hiding", "Getters & Setters", "Access Modifiers",
            "Abstraction", "Abstract Class", "Interface", "Abstract Method", "Default Methods", "Static Interface Methods",
            "Inheritance", "Single Inheritance", "Multilevel Inheritance", "Hierarchical Inheritance", "Multiple (via Interface)", "Hybrid (Concept)",
            "Polymorphism", "Compile-time Polymorphism", "Runtime Polymorphism", "Method Overloading", "Method Overriding"
          ]
        },
        {
          module: "Module 4: Keywords",
          topics: ["this Keyword", "super Keyword", "static Keyword", "final Keyword"]
        },
        {
          module: "Module 5: Constructors",
          topics: ["Default Constructor", "Parameterized Constructor", "Constructor Chaining"]
        },
        {
          module: "Module 6: Packages",
          topics: ["User-defined Packages", "Import Statements", "Package Access Rules"]
        },
        {
          module: "Module 7: Access Modifiers",
          topics: ["public", "private", "protected", "default (Package-Private)"]
        },
        {
          module: "Module 8: Interfaces",
          topics: ["Functional Interface", "Marker Interface", "Multiple Interfaces Implementation"]
        },
        {
          module: "Module 9: Object Class",
          topics: ["equals()", "hashCode()", "toString()", "clone()"]
        },
        {
          module: "Module 10: SOLID Principles",
          topics: ["Single Responsibility Principle (S)", "Open/Closed Principle (O)", "Liskov Substitution Principle (L)", "Interface Segregation Principle (I)", "Dependency Inversion Principle (D)"]
        },
        {
          module: "Module 11: Design Patterns",
          topics: ["Singleton Pattern", "Factory Pattern", "Builder Pattern", "Observer Pattern"]
        },
        {
          module: "Module 12: OOP Interview Questions",
          topics: [
            "Class vs Object", "Interface vs Abstract Class", "Overloading vs Overriding",
            "Encapsulation vs Abstraction", "Inheritance Types", "this vs super",
            "final vs finally vs finalize", "Object Class Methods", "SOLID Principles Questions"
          ]
        }
      ];
    } else if (presetType === 'os') {
      languageExt = 'c';
      syllabusData = [
        {
          module: "Module 1: Introduction to Operating System",
          topics: ["What is Operating System?", "Functions of OS", "Types of OS (Batch, Multi-programmed, Time-sharing, Real-time)"]
        },
        {
          module: "Module 2: Process Management",
          topics: ["Process vs Program", "Process Control Block (PCB)", "Process States", "Context Switching", "Threads & Multithreading"]
        },
        {
          module: "Module 3: CPU Scheduling",
          topics: ["First-Come, First-Served (FCFS)", "Shortest Job First (SJF)", "Shortest Remaining Time First (SRTF)", "Priority Scheduling", "Round Robin (RR)", "Multilevel Queue Scheduling"]
        },
        {
          module: "Module 4: Process Synchronization",
          topics: ["Race Condition", "Critical Section Problem", "Semaphores (Counting & Binary)", "Mutex Locks", "Monitors"]
        },
        {
          module: "Module 5: Deadlocks",
          topics: ["What is Deadlock?", "Coffman Conditions", "Deadlock Prevention", "Deadlock Avoidance", "Deadlock Detection & Recovery", "Banker's Algorithm"]
        },
        {
          module: "Module 6: Memory Management",
          topics: ["Paging Architecture", "Segmentation", "Virtual Memory Concept", "Demand Paging", "Thrashing"]
        },
        {
          module: "Module 7: Page Replacement Algorithms",
          topics: ["First-In, First-Out (FIFO)", "Least Recently Used (LRU)", "Optimal Page Replacement"]
        },
        {
          module: "Module 8: File Systems",
          topics: ["File Concepts & Attributes", "Directory Structure", "File Allocation Tables (FAT)", "NTFS", "Inodes in Unix/Linux"]
        },
        {
          module: "Module 9: Disk Scheduling",
          topics: ["FCFS Disk Scheduling", "Shortest Seek Time First (SSTF)", "SCAN (Elevator)", "C-SCAN", "LOOK & C-LOOK"]
        },
        {
          module: "Module 10: Security & Protection",
          topics: ["Authentication Mechanisms", "Authorization & Access Matrix", "Access Control Lists (ACL)"]
        },
        {
          module: "Module 11: OS Interview Questions",
          topics: [
            "Process vs Thread", "Multiprocessing vs Multithreading", "Context Switching Mechanics",
            "Deadlock Conditions", "Semaphore vs Mutex", "Paging vs Segmentation",
            "Virtual Memory & Thrashing", "Scheduling Algorithms Comparison", "LRU vs FIFO Page Replacement"
          ]
        }
      ];
    } else if (presetType === 'cn') {
      languageExt = 'sh';
      syllabusData = [
        {
          module: "Module 1: Computer Network Basics",
          topics: ["What is Network?", "Types of Networks (LAN, MAN, WAN, PAN)", "Network Topologies (Bus, Star, Ring, Mesh, Tree)"]
        },
        {
          module: "Module 2: OSI Model",
          topics: [
            "Physical Layer", "Data Link Layer", "Network Layer", "Transport Layer",
            "Session Layer", "Presentation Layer", "Application Layer", "Responsibilities of Every OSI Layer"
          ]
        },
        {
          module: "Module 3: TCP/IP Model",
          topics: ["Application Layer", "Transport Layer", "Internet Layer", "Network Access Layer"]
        },
        {
          module: "Module 4: IP Addressing",
          topics: ["IPv4 Architecture", "IPv6 Architecture", "Public IP vs Private IP", "Static IP vs Dynamic IP"]
        },
        {
          module: "Module 5: Subnetting",
          topics: ["Classless Inter-Domain Routing (CIDR)", "Subnet Mask", "Variable Length Subnet Mask (VLSM)"]
        },
        {
          module: "Module 6: MAC Address & Address Resolution",
          topics: ["MAC Address Structure", "Address Resolution Protocol (ARP)", "Reverse ARP (RARP)"]
        },
        {
          module: "Module 7: Transport Layer Protocols",
          topics: [
            "Transmission Control Protocol (TCP)", "TCP Handshake (Three-Way)", "Flow Control & Sliding Window", "Congestion Control",
            "User Datagram Protocol (UDP)", "TCP vs UDP Comparison"
          ]
        },
        {
          module: "Module 8: Routing Algorithms",
          topics: ["Router & Routing Table", "Static Routing", "Dynamic Routing Protocols (RIP, OSPF, BGP)"]
        },
        {
          module: "Module 9: Switching Techniques",
          topics: ["Circuit Switching", "Packet Switching", "Message Switching"]
        },
        {
          module: "Module 10: Application Layer Protocols",
          topics: ["HTTP & HTTPS", "FTP & SFTP", "SMTP, POP3 & IMAP", "SSH", "Domain Name System (DNS)", "DHCP", "SNMP"]
        },
        {
          module: "Module 11: Network Devices",
          topics: ["Hub vs Switch", "Router vs Gateway", "Bridge", "Modem", "Firewall Devices"]
        },
        {
          module: "Module 12: Network Security",
          topics: ["Firewalls", "Virtual Private Network (VPN)", "SSL / TLS Handshake", "Encryption (Symmetric & Asymmetric)", "Network Address Translation (NAT)"]
        },
        {
          module: "Module 13: Socket Programming Basics",
          topics: ["Client-Server Architecture", "Port Numbers Standards", "Socket Creation & Binding"]
        },
        {
          module: "Module 14: CN Interview Questions",
          topics: [
            "OSI vs TCP/IP Model", "TCP vs UDP Deep Dive", "HTTP vs HTTPS", "Hub vs Switch vs Router",
            "Router vs Gateway", "IPv4 vs IPv6", "DNS Resolution Process", "DHCP DORA Process",
            "MAC Address vs IP Address", "TCP Three-Way Handshake", "SSL/TLS Handshake", "Well-Known Port Numbers", "Firewall & NAT"
          ]
        }
      ];
    } else if (presetType === 'git') {
      languageExt = 'sh';
      syllabusData = [
        {
          module: "Module 1: Introduction to Version Control",
          topics: [
            "What is Version Control System (VCS)?", "Why Version Control?", "Types of VCS",
            "Centralized vs Distributed VCS", "What is Git?", "What is GitHub?", "Git vs GitHub", "Benefits of Git"
          ]
        },
        {
          module: "Module 2: Git Installation & Configuration",
          topics: [
            "Install Git", "Verify Installation", "Configure Username", "Configure Email",
            "Git Config (global, system, local)", "Check Git Version & Config List"
          ]
        },
        {
          module: "Module 3: Repositories",
          topics: ["Local Repository", "Remote Repository", "Initialize Repository (git init)", "Clone Repository (git clone)"]
        },
        {
          module: "Module 4: Basic Git Commands",
          topics: ["git status", "git add", "git commit", "git log", "git diff", "git show", "git rm", "git mv", "git restore", "git clean"]
        },
        {
          module: "Module 5: Commit History & Best Practices",
          topics: ["Commit Architecture", "Writing Meaningful Commit Messages", "Commit Best Practices", "git log --oneline --graph --all"]
        },
        {
          module: "Module 6: Branching",
          topics: [
            "What is Branch?", "Main / Master Branch", "Feature Branch", "Branch Workflow",
            "git branch", "git checkout & git switch", "git checkout -b", "git branch -d"
          ]
        },
        {
          module: "Module 7: Merging & Conflict Resolution",
          topics: ["Fast-Forward Merge", "Three-Way Merge", "Merge Conflicts Resolution"]
        },
        {
          module: "Module 8: Remote Repository Commands",
          topics: ["git remote add origin", "git remote -v", "git push", "git pull", "git fetch"]
        },
        {
          module: "Module 9: GitHub Fundamentals",
          topics: ["Create Repository", "Public vs Private Repository", "Fork Repository", "Clone Repository", "Delete Repository"]
        },
        {
          module: "Module 10: GitHub Collaboration",
          topics: ["Fork & Clone Workflow", "Pull Request (PR) Creation", "Code Review Process", "Merge Pull Request"]
        },
        {
          module: "Module 11: Undo Operations",
          topics: ["git reset (--soft, --mixed, --hard)", "git revert", "git restore"]
        },
        {
          module: "Module 12: Git Stashing",
          topics: ["git stash", "git stash list", "git stash pop", "git stash apply", "git stash clear"]
        },
        {
          module: "Module 13: Git Tags",
          topics: ["Lightweight & Annotated Tags", "git tag v1.0", "git push origin v1.0"]
        },
        {
          module: "Module 14: Cherry-Pick",
          topics: ["What is Cherry-Picking?", "git cherry-pick <commit-hash>"]
        },
        {
          module: "Module 15: Git Rebase",
          topics: ["Git Rebase vs Merge", "Interactive Rebase (git rebase -i)", "Squashing Commits"]
        },
        {
          module: "Module 16: Git Ignore (.gitignore)",
          topics: ["Creating .gitignore", "Ignoring node_modules, .env, build, dist, logs", "git check-ignore"]
        },
        {
          module: "Module 17: GitHub README",
          topics: ["Creating Professional README.md", "Project Description, Features, Tech Stack, Installation, Screenshots, License"]
        },
        {
          module: "Module 18: GitHub Markdown",
          topics: ["Headings & Formatting", "Lists & Tables", "Images & Links", "Code Blocks & Shields Badges"]
        },
        {
          module: "Module 19: GitHub Issues",
          topics: ["Creating & Closing Issues", "Labels & Milestones"]
        },
        {
          module: "Module 20: GitHub Projects",
          topics: ["Kanban Board", "Sprint Planning & Task Tracking"]
        },
        {
          module: "Module 21: GitHub Actions (CI/CD)",
          topics: ["Workflows & Triggers", "Build, Test & Deploy Automation", "Creating .github/workflows/main.yml"]
        },
        {
          module: "Module 22: GitHub Pages",
          topics: ["Deploying Static Website on GitHub Pages"]
        },
        {
          module: "Module 23: Git LFS (Large File Storage)",
          topics: ["Git LFS Setup & Tracking Large Binary Files"]
        },
        {
          module: "Module 24: Git Hooks",
          topics: ["pre-commit hook", "post-commit hook", "pre-push hook (Husky)"]
        },
        {
          module: "Module 25: SSH Authentication",
          topics: ["ssh-keygen", "Adding SSH Key to GitHub", "ssh -T git@github.com"]
        },
        {
          module: "Module 26: GitHub Security",
          topics: ["Encrypted Secrets", "Personal Access Token (PAT)", "Branch Protection Rules"]
        },
        {
          module: "Module 27: Git Workflows",
          topics: ["Git Flow Strategy", "GitHub Flow", "Trunk-Based Development"]
        },
        {
          module: "Module 28: Open Source Contribution",
          topics: ["Fork, Clone, Branch, Commit & PR Workflow"]
        },
        {
          module: "Module 29: Git Best Practices",
          topics: ["Small Atomic Commits", "Meaningful Messages", "Branch Naming Conventions", "Pull Request Guidelines"]
        },
        {
          module: "Module 30: Git & GitHub Interview Questions",
          topics: [
            "Git vs GitHub", "Centralized vs Distributed VCS", "git add vs commit vs push",
            "git pull vs git fetch", "git clone vs fork", "Branching & Merging Questions",
            "git merge vs git rebase", "git reset (--soft, --mixed, --hard)", "Merge Conflict Resolution",
            "Pull Request & Code Review Questions", "GitHub Actions & Secrets Questions"
          ]
        }
      ];
    } else if (presetType === 'python') {
      languageExt = 'py';
      syllabusData = [
        {
          module: "Module 1: Introduction to Python",
          topics: [
            "What is Python?", "History of Python", "Features of Python", "Applications of Python",
            "Installing Python", "Python IDEs (VS Code, PyCharm, Jupyter)", "Running Python Programs",
            "Python Interpreter & GIL", "pip Package Manager", "Virtual Environment (venv)"
          ]
        },
        {
          module: "Module 2: Python Basics",
          topics: [
            "Syntax & Structure", "Comments & Docstrings", "Variables & Dynamic Typing",
            "Keywords & Identifiers", "Input & Output Functions", "Type Casting", "Multiple Assignment & Swapping"
          ]
        },
        {
          module: "Module 3: Data Types Overview",
          topics: [
            "Numeric Data Types (int, float, complex)", "Boolean Data Type (bool)", "String Data Type (str)",
            "Sequence Types (list, tuple, range)", "Set Types (set, frozenset)", "Mapping Type (dict)",
            "Binary Types (bytes, bytearray)", "NoneType"
          ]
        },
        {
          module: "Module 4: Operators",
          topics: [
            "Arithmetic Operators", "Assignment Operators", "Comparison / Relational Operators",
            "Logical Operators", "Bitwise Operators", "Membership Operators (in, not in)", "Identity Operators (is, is not)"
          ]
        },
        {
          module: "Module 5: Control Flow",
          topics: ["if Statement", "if-else Statement", "elif Ladder", "Nested if Conditions"]
        },
        {
          module: "Module 6: Loops",
          topics: ["for Loop & range()", "while Loop", "Nested Loops", "break Statement", "continue Statement", "pass Statement"]
        },
        {
          module: "Module 7: Strings Deep Dive",
          topics: ["String Creation & Immutability", "Indexing & Negative Indexing", "Slicing Techniques", "String Methods", "f-Strings & Formatting", "Escape Characters"]
        },
        {
          module: "Module 8: Lists",
          topics: [
            "List Creation & Mutability", "List Indexing & Slicing",
            "List Methods (append, extend, insert)", "List Modification (remove, pop, clear)",
            "List Ordering (sort, reverse)", "List Copying (Shallow vs Deep Copy)"
          ]
        },
        {
          module: "Module 9: Tuples",
          topics: ["Tuple Creation & Immutability", "Tuple Packing & Unpacking", "Tuple Indexing & Slicing", "Tuple Methods (count, index)"]
        },
        {
          module: "Module 10: Sets",
          topics: [
            "Set Creation & Uniqueness", "Adding & Removing Elements (add, remove, discard)",
            "Set Operations (union, intersection, difference, symmetric_difference)", "frozenset Immutability"
          ]
        },
        {
          module: "Module 11: Dictionaries",
          topics: [
            "Dictionary Creation & Key-Value Pairs", "Accessing & Modifying Dictionary Values",
            "Dictionary Methods (keys, values, items, get, update)", "Dictionary Comprehension"
          ]
        },
        {
          module: "Module 12: Functions",
          topics: [
            "Function Definition & Call", "Parameters vs Arguments", "Default Arguments",
            "Keyword Arguments", "Variable Length Arguments (*args, **kwargs)", "Lambda Anonymous Functions", "Recursion"
          ]
        },
        {
          module: "Module 13: Scope & Namespaces",
          topics: ["LEGB Rule (Local, Enclosing, Global, Built-in)", "global Keyword", "nonlocal Keyword"]
        },
        {
          module: "Module 14: Modules & Packages",
          topics: ["import Statement", "from ... import Syntax", "Built-in Modules", "Creating User-defined Modules", "Packages & __init__.py"]
        },
        {
          module: "Module 15: Exception Handling",
          topics: ["try and except Blocks", "else and finally Clauses", "raise Statement", "Creating Custom Exceptions"]
        },
        {
          module: "Module 16: File Handling",
          topics: ["Opening Files (open())", "Reading Files (read, readline, readlines)", "Writing & Appending Files", "Working with CSV Files", "Working with JSON Files"]
        },
        {
          module: "Module 17: Object-Oriented Programming (OOP)",
          topics: [
            "Class & Object Concepts", "Constructor (__init__)", "Encapsulation & Private Members",
            "Abstraction", "Inheritance Types", "Polymorphism & Method Overriding", "Magic / Dunder Methods (__str__, __repr__, __len__)"
          ]
        },
        {
          module: "Module 18: Iterators & Generators",
          topics: ["Iterable vs Iterator (__iter__, __next__)", "Generators & yield Keyword", "Generator Expressions vs List Comprehension"]
        },
        {
          module: "Module 19: Decorators",
          topics: ["Function Decorators", "Decorators with Arguments", "Class Decorators", "Nested & Chained Decorators"]
        },
        {
          module: "Module 20: Context Managers",
          topics: ["with Statement", "Custom Context Managers (__enter__, __exit__)", "contextlib Module"]
        },
        {
          module: "Module 21: Regular Expressions",
          topics: ["re Module Overview", "Pattern Matching Concepts", "search() vs match() vs findall()", "sub() Pattern Substitution"]
        },
        {
          module: "Module 22: Date & Time",
          topics: ["datetime Module", "time Module", "calendar Module", "Formatting Dates (strftime, strptime)"]
        },
        {
          module: "Module 23: Math & Random",
          topics: ["math Module Functions", "random Module & Pseudorandom Generation"]
        },
        {
          module: "Module 24: Collections Module",
          topics: ["Counter Class", "defaultdict Class", "deque Doubly Ended Queue", "OrderedDict Class", "namedtuple Factory"]
        },
        {
          module: "Module 25: OS & System Programming",
          topics: ["os Module File & Dir Operations", "shutil High-level File Operations", "pathlib Object-oriented Paths", "sys Module System Arguments"]
        },
        {
          module: "Module 26: JSON Processing",
          topics: ["json.loads() & json.dumps()", "Reading JSON Files", "Writing JSON Files"]
        },
        {
          module: "Module 27: Multithreading",
          topics: ["threading Module", "ThreadPoolExecutor", "Thread Synchronization & Locks (Lock, RLock)"]
        },
        {
          module: "Module 28: Multiprocessing",
          topics: ["multiprocessing Module", "Process Pool (Pool)", "Inter-process Communication (Queue, Pipe)"]
        },
        {
          module: "Module 29: Networking",
          topics: ["socket Programming Basics", "TCP Client Implementation", "TCP Server Implementation"]
        },
        {
          module: "Module 30: Database Programming",
          topics: ["SQLite Database & sqlite3 Module", "MySQL Database & mysql-connector", "MongoDB & pymongo Driver"]
        },
        {
          module: "Module 31: Web Scraping",
          topics: ["requests Library HTTP Fetching", "BeautifulSoup HTML Parsing", "Selenium Browser Automation", "Scrapy Framework Overview"]
        },
        {
          module: "Module 32: REST API with Python",
          topics: ["requests HTTP Methods (GET, POST, PUT, DELETE)", "Handling API Response Headers & JSON", "API Authentication Tokens"]
        },
        {
          module: "Module 33: FastAPI (Recommended Framework)",
          topics: [
            "FastAPI Installation & Uvicorn", "Routing & Path Parameters", "Query Parameters & Validation",
            "Request Body & Pydantic Schemas", "Middleware & CORS", "JWT Authentication & OAuth2",
            "File Upload Endpoints", "Dependency Injection (Depends)", "Automatic Swagger UI Docs"
          ]
        },
        {
          module: "Module 34: Flask Framework",
          topics: ["Flask Application Basics", "Routing & Views", "Jinja2 Templates", "Form Handling & Request Data", "Building REST APIs in Flask"]
        },
        {
          module: "Module 35: Django Framework",
          topics: ["Django Project & App Architecture", "Models & ORM Database Migration", "Views & URL Routing", "Templates & Form Handling", "Built-in Admin Panel & Auth System"]
        },
        {
          module: "Module 36: NumPy",
          topics: ["NumPy N-Dimensional Arrays (ndarray)", "Array Indexing & Slicing", "Broadcasting Rules", "Vectorized Operations"]
        },
        {
          module: "Module 37: Pandas",
          topics: ["Series & DataFrame Data Structures", "Reading CSV & Excel Files", "Data Filtering & Selection", "GroupBy & Aggregation", "Merge & Join DataFrames", "Handling Missing Data"]
        },
        {
          module: "Module 38: Data Visualization",
          topics: ["Matplotlib Line & Bar Charts", "Pie Charts & Histograms", "Scatter Plots & Seaborn Overview"]
        },
        {
          module: "Module 39: Machine Learning",
          topics: ["scikit-learn Overview", "Linear & Logistic Regression", "Decision Trees & Random Forests", "Support Vector Machines (SVM)", "K-Nearest Neighbors (KNN)", "Model Evaluation Metrics"]
        },
        {
          module: "Module 40: Deep Learning",
          topics: ["TensorFlow & Keras Overview", "PyTorch Framework", "Convolutional Neural Networks (CNN)", "Recurrent Neural Networks (RNN)"]
        },
        {
          module: "Module 41: Computer Vision (OpenCV)",
          topics: ["Image Reading & Processing", "Face & Object Detection", "Optical Character Recognition (OCR)"]
        },
        {
          module: "Module 42: Testing in Python",
          topics: ["unittest Framework", "pytest Framework & Fixtures", "Mocking Objects (unittest.mock)"]
        },
        {
          module: "Module 43: Packaging & Dependency Management",
          topics: ["pip & requirements.txt", "Virtual Environments Management", "Poetry Package Manager Overview"]
        },
        {
          module: "Module 44: Deployment",
          topics: ["Dockerizing Python Apps", "Deploying to Render & Railway", "AWS EC2 Deployment", "Gunicorn & Nginx WSGI Server"]
        },
        {
          module: "Module 45: Design Patterns in Python",
          topics: ["Singleton Pattern", "Factory Pattern", "Observer Pattern", "Strategy Pattern"]
        },
        {
          module: "Module 46: Python Interview Questions",
          topics: [
            "Mutable vs Immutable Data Types", "List vs Tuple vs Set vs Dict Comparison",
            "Shallow Copy vs Deep Copy", "Lambda vs Regular Function", "Decorators & Generators Questions",
            "Global Interpreter Lock (GIL) Explained", "Multithreading vs Multiprocessing Comparison",
            "Context Managers & Memory Management", "Flask vs Django vs FastAPI Comparison"
          ]
        }
      ];
    } else if (presetType === 'javascript') {
      languageExt = 'js';
      syllabusData = [
        {
          module: "🔥 JAVASCRIPT VVIP INTERVIEW CONCEPTS",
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
          module: "JAVASCRIPT INTERVIEW TRAPS",
          topics: [
            "var vs let vs const", "== vs === equality", "null vs undefined", "NaN", "typeof null", 
            "typeof [] array", "typeof function", "0 == false trap zero", "[] == false trap array", "[] == [] trap array equality", 
            "{} == {} trap object equality", "this output questions", "Closure output questions", 
            "Hoisting output questions", "Event Loop output questions", "Promise output questions", 
            "setTimeout output questions", "Prototype output questions"
          ]
        },
        {
          module: "JAVASCRIPT CODING INTERVIEW",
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
          module: "PHASE 1: JAVASCRIPT FUNDAMENTALS",
          topics: [
            "JavaScript Introduction", "JavaScript Engine", "How JavaScript Executes Code", 
            "Variables — var, let, const", "Data Types", "Primitive vs Non-Primitive", 
            "Type Checking — typeof", "Type Conversion", "Type Coercion", "Truthy and Falsy Values", 
            "null vs undefined", "== vs === equality", "Operators", "Template Literals", "Strict Mode — \"use strict\""
          ]
        },
        {
          module: "PHASE 2: SCOPE, HOISTING & EXECUTION",
          topics: [
            "Global Scope", "Function Scope", "Block Scope", "Lexical Scope", "Scope Chain", 
            "Hoisting", "Hoisting of var", "Hoisting of let and const", "Temporal Dead Zone (TDZ)", 
            "Function Hoisting", "Execution Context", "Global Execution Context", 
            "Function Execution Context", "Creation Phase", "Execution Phase", 
            "Variable Environment", "Lexical Environment"
          ]
        },
        {
          module: "PHASE 3: FUNCTIONS — INTERVIEW CORE",
          topics: [
            "Function Declaration", "Function Expression", "Arrow Function", "Anonymous Function", 
            "Callback Function", "First-Class Functions", "Higher-Order Functions", "Pure Functions", 
            "Impure Functions", "IIFE", "Function Parameters", "Default Parameters", 
            "Rest Parameters", "Returning Functions", "Functions as Arguments", "Functions Returning Functions"
          ]
        },
        {
          module: "PHASE 4: CLOSURES & ADVANCED FUNCTION CONCEPTS",
          topics: [
            "Closure", "How Closure Works", "Lexical Environment + Closure", "Closure with Functions", 
            "Closure with Loops", "Closure for Data Privacy", "Closure in Event Handlers", 
            "Closure in setTimeout", "Closure in React", "Practical Closure Examples", 
            "Common Closure Interview Problems"
          ]
        },
        {
          module: "PHASE 5: this, CALL, APPLY & BIND",
          topics: [
            "this Keyword", "this in Global Context", "this inside Regular Function", 
            "this inside Object", "this inside Nested Function", "this inside Arrow Function", 
            "this inside Classes", "call()", "apply()", "bind()", "Difference between call, apply, bind", 
            "Method Borrowing", "Explicit Binding", "Implicit Binding"
          ]
        },
        {
          module: "PHASE 6: OBJECTS, PROTOTYPES & OOP",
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
          module: "PHASE 7: ARRAYS & HIGHER-ORDER ARRAY METHODS",
          topics: [
            "Arrays", "Array Destructuring", "forEach()", "map()", "filter()", "reduce()", 
            "find()", "findIndex()", "some()", "every()", "includes()", "indexOf()", "sort()", 
            "slice()", "splice()", "concat()", "flat()", "flatMap()", "map vs forEach", 
            "filter vs find", "reduce interview problems"
          ]
        },
        {
          module: "PHASE 8: DESTRUCTURING, SPREAD, REST & MODERN JS",
          topics: [
            "Array Destructuring", "Object Destructuring", "Nested Destructuring", 
            "Default Values in Destructuring", "Spread Operator", "Rest Operator", 
            "Spread vs Rest", "Default Parameters", "Optional Chaining ?.", 
            "Nullish Coalescing ??", "Short-Circuit Evaluation", "Template Literals", 
            "Enhanced Object Literals", "Computed Property Names"
          ]
        },
        {
          module: "PHASE 9: ASYNCHRONOUS JAVASCRIPT",
          topics: [
            "Synchronous JavaScript", "Asynchronous JavaScript", "Callback Functions", 
            "Callback Hell", "Promise Introduction", "Promise States", "Creating Promises", 
            ".then()", ".catch()", ".finally()", "Promise Chaining", "Promise.all()", 
            "Promise.allSettled()", "Promise.race()", "Promise.any()", "async", "await", 
            "Error Handling with async/await", "Sequential vs Parallel Execution", "Async/Await vs Promises"
          ]
        },
        {
          module: "PHASE 10: EVENT LOOP",
          topics: [
            "Call Stack", "Web APIs", "Callback Queue", "Microtask Queue", "Macrotask Queue", 
            "Event Loop", "setTimeout", "setInterval", "queueMicrotask", "Promise Microtasks", 
            "Task Priority", "Event Loop Execution Flow", "Microtask vs Macrotask", 
            "Browser Event Loop", "Node.js Event Loop Basics", "Output-Based Event Loop Questions"
          ]
        },
        {
          module: "PHASE 11: EVENTS & DOM",
          topics: [
            "DOM Introduction", "DOM Tree", "Selecting Elements", "Creating Elements", 
            "Modifying Elements", "Event Listeners", "Event Object", "Event Bubbling", 
            "Event Capturing", "Event Delegation", "preventDefault()", "stopPropagation()", 
            "stopImmediatePropagation()", "Event Propagation", "Keyboard Events", 
            "Mouse Events", "Form Events"
          ]
        },
        {
          module: "PHASE 12: DEBOUNCING, THROTTLING & PERFORMANCE",
          topics: [
            "Debouncing", "Throttling", "Debounce vs Throttle", "Search Input Debouncing", 
            "Scroll Throttling", "Resize Event Optimization", "Garbage Collection", 
            "Memory Management", "Memory Leak", "Performance Optimization"
          ]
        },
        {
          module: "PHASE 13: MEMORY, COPY & IMMUTABILITY",
          topics: [
            "Stack Memory", "Heap Memory", "Primitive Storage", "Reference Types", 
            "Pass by Value", "Pass by Reference", "Shallow Copy", "Deep Copy", "Spread Copy", 
            "Object.assign()", "structuredClone()", "Immutable Data", "Garbage Collection", "Memory Leaks"
          ]
        },
        {
          module: "PHASE 14: ES MODULES & ERROR HANDLING",
          topics: [
            "Modules", "export", "import", "Default Export", "Named Export", "CommonJS", 
            "ES Modules", "try", "catch", "finally", "throw", "Custom Errors", 
            "Error Handling in Promises", "Error Handling in Async/Await"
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

      let codeSnippet = `// Production Example: ${cleanTitle}\nexport function demo${cleanTitle.replace(/[^a-zA-Z0-9]/g, '')}() {\n  console.log("Executing ${cleanTitle}...");\n}`;

      let comparisonTable = '';
      if (cleanTitle.toLowerCase().includes(' vs ') || cleanTitle.toLowerCase().includes('difference')) {
        const parts = cleanTitle.split(/ vs /i);
        const termA = parts[0] ? parts[0].trim() : 'Feature A';
        const termB = parts[1] ? parts[1].trim() : 'Feature B';

        comparisonTable = `
          <h3>📊 Comparison Table: ${termA} vs ${termB}</h3>
          <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%; margin: 16px 0;">
            <thead>
              <tr style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
                <th>Criteria</th>
                <th>${termA}</th>
                <th>${termB}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Mutability / Type</strong></td>
                <td>Specific type rules for ${termA}</td>
                <td>Distinct memory behavior for ${termB}</td>
              </tr>
              <tr>
                <td><strong>Performance & Speed</strong></td>
                <td>Faster for specific operations</td>
                <td>Higher overhead or different execution model</td>
              </tr>
              <tr>
                <td><strong>Syntax & Access</strong></td>
                <td>Standard syntax pattern</td>
                <td>Specialized method interface</td>
              </tr>
              <tr>
                <td><strong>Best Use Case</strong></td>
                <td>Ideal for general dynamic usage</td>
                <td>Ideal for data safety & performance</td>
              </tr>
            </tbody>
          </table>
        `;
      }



      return {
        notes: `
          <h2>⚡ ${cleanTitle} — Core Concepts & Interview Guide</h2>
          <p>This section covers <strong>${cleanTitle}</strong> inside <em>${moduleTitle}</em> for mastering core engineering and interview preparation.</p>

          ${comparisonTable}

          <h3>🎯 Key Takeaways</h3>
          <ul>
            <li><strong>Core Concept:</strong> <code>${cleanTitle}</code> is a critical topic frequently evaluated in technical interviews and real-world system design.</li>
            <li><strong>Primary Benefit:</strong> Provides clean architectural patterns, optimizes resource utilization, and prevents system bottlenecks.</li>
            <li><strong>Best Practice:</strong> Always write self-documenting code, strictly enforce modular boundaries, and handle edge cases gracefully.</li>
          </ul>

          <h3>💡 Real-World Analogy</h3>
          <p>Think of <strong>${cleanTitle}</strong> like a standardized blueprint in industrial manufacturing: It defines exact operational rules, clear interfaces, and predictable behavior across execution threads.</p>

          <h3>⚡ How It Works Under The Hood</h3>
          <p>The underlying system kernel / runtime engine manages memory allocation, stack execution frames, and registers for <code>${cleanTitle}</code> with optimized low-level instructions.</p>

          <h3>🔥 Common Tricky Interview Questions</h3>
          <p><strong>Q1: What is the main purpose of ${cleanTitle}?</strong><br/>
          <em>Answer:</em> It guarantees predictable, deterministic behavior and clean separation of concerns within complex software architectures.</p>
          
          <p><strong>Q2: What is a common pitfall or misconception regarding ${cleanTitle}?</strong><br/>
          <em>Answer:</em> Misunderstanding execution context boundaries or failing to release allocated system resources properly.</p>
        `,
        codeFiles: [{
          name: `${cleanTitle.replace(/[^a-zA-Z0-9]/g, '')}.${languageExt}`,
          content: codeSnippet
        }],
        resources: [
          'https://developer.mozilla.org/en-US/docs/Web/JavaScript'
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
