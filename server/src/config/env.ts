import { z } from 'zod';
import dotenv from 'dotenv';
import { logger } from './logger';

dotenv.config();

const isTest = process.env.NODE_ENV === 'test';

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  MONGODB_URI: z
    .string()
    .url()
    .default(
      isTest
        ? 'mongodb://127.0.0.1:27017/interview-prep-test'
        : 'mongodb://127.0.0.1:27017/interview-prep'
    ),
  JWT_SECRET: z
    .string()
    .min(8)
    .default(isTest ? 'testsecretkey' : 'supersecretjwtkeychangeinproduction'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(8)
    .default(isTest ? 'testrefreshsecretkey' : 'supersecretrefreshjwtkeychangeinproduction'),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),

  // Gemini AI Key is optional for local development (enables mock system fallback)
  GEMINI_API_KEY: z.string().optional(),

  // Services
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  // Mailer
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  FROM_EMAIL: z.string().email().default('noreply@ai-prep.com'),
});

let parsedEnv: z.infer<typeof envSchema>;

try {
  parsedEnv = envSchema.parse(process.env);
} catch (error: any) {
  logger.error('Invalid environment configuration:');
  console.error(error.format());
  process.exit(1);
}

export const env = parsedEnv;
