import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';
import { existsSync } from 'node:fs';

// Compiled files live under server/dist/server/src; both entry points use the same settings.
const sourceRoot = path.resolve(__dirname, '../..');
const serverRoot = existsSync(path.join(sourceRoot, 'package.json')) ? sourceRoot : path.resolve(sourceRoot, '../..');
dotenv.config({ path: path.join(serverRoot, '.env') });
dotenv.config({ path: path.resolve(serverRoot, '../.env') });

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.string().default('development'),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z.string().min(1, 'JWT_SECRET is required'),
  JWT_REFRESH_SECRET: z.string().min(1, 'JWT_REFRESH_SECRET is required'),
  JWT_EXPIRE: z.string().default('15m'),
  JWT_REFRESH_EXPIRE: z.string().default('7d'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  AI_API_KEY: z.string().optional(),
  AI_PROVIDER: z.string().optional(),
  AI_LOCAL_URL: z.string().url().default('http://127.0.0.1:8081/v1'),
  AI_LOCAL_MODEL: z.string().trim().min(1).default('devi-local')
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const env = parsed.data!;
