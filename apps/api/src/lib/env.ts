import { config } from "dotenv";
import { z } from "zod";

config();

const env_schema = z.object({
  DATABASE_URL: z.string().min(1),
  PORT: z.coerce.number().int().positive(),
  NODE_ENV: z.enum(["development", "test", "production"]),
  TEST_DATABASE_URL: z.string().min(1).optional()
});

export const env = env_schema.parse({
  DATABASE_URL:
    process.env.DATABASE_URL ??
    "postgresql://dev:dev@localhost:5432/candidate_tracker",
  PORT: process.env.PORT ?? "3001",
  NODE_ENV: process.env.NODE_ENV ?? "development",
  TEST_DATABASE_URL: process.env.TEST_DATABASE_URL
});
