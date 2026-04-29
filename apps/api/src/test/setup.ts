import { Client } from "pg";
import { afterAll, beforeAll, beforeEach } from "vitest";
import { create_database } from "../lib/db";
import { env } from "../lib/env";
import { migrate_database, reset_database } from "./helpers";

const default_test_database_url =
  env.TEST_DATABASE_URL ??
  "postgresql://dev:dev@localhost:5432/candidate_tracker_test";
const admin_database_url = new URL(default_test_database_url);
admin_database_url.pathname = "/postgres";

async function ensure_test_database(): Promise<void> {
  const admin_client = new Client({
    connectionString: admin_database_url.toString()
  });

  await admin_client.connect();

  try {
    await admin_client.query(
      "CREATE DATABASE candidate_tracker_test"
    );
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: string }).code
        : undefined;

    if (code !== "42P04" && code !== "23505") {
      throw error;
    }
  } finally {
    await admin_client.end();
  }
}

const database_connection = create_database(default_test_database_url);

beforeAll(async () => {
  await ensure_test_database();
  await migrate_database(default_test_database_url);
});

beforeEach(async () => {
  await reset_database(database_connection.database);
});

afterAll(async () => {
  await database_connection.pool.end();
});

export const test_database = database_connection.database;
