import { drizzle } from "drizzle-orm/node-postgres";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { env } from "./env";

export type AppDatabase = NodePgDatabase<typeof schema>;

export function create_database(connection_string: string): {
  database: AppDatabase;
  pool: Pool;
} {
  const pool = new Pool({
    connectionString: connection_string
  });

  return {
    database: drizzle(pool, { schema }),
    pool
  };
}

export const { database, pool } = create_database(env.DATABASE_URL);
