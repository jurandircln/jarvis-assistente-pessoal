import * as dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  BOT_TOKEN: z.string(),
  TELEGRAM_ALLOWED_USER_IDS: z.string().transform((val) => val.split(',').map((id) => id.trim())),
  PRIMARY_PROVIDER: z.enum(['gemini', 'deepseek', 'openai']).default('gemini'),
  GEMINI_API_KEY: z.string().optional(),
  DEEPSEEK_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  MAX_ITERATIONS: z.coerce.number().default(5),
});

export const env = envSchema.parse(process.env);
