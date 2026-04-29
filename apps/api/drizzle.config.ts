import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config();

const database_url =
  process.env.DATABASE_URL ??
  "postgresql://dev:dev@localhost:5432/candidate_tracker";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: database_url
  }
});
