import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";

type MigrationJournal = {
  entries: Array<{
    idx: number;
    tag: string;
  }>;
};

const journal_path = fileURLToPath(
  new URL("../../drizzle/meta/_journal.json", import.meta.url)
);
const migrations_directory = new URL("../../drizzle/", import.meta.url);

async function read_journal(): Promise<MigrationJournal> {
  const file_contents = await readFile(journal_path, "utf8");
  return JSON.parse(file_contents) as MigrationJournal;
}

export async function apply_migrations(connection_string: string): Promise<void> {
  const journal = await read_journal();
  const pool = new Pool({
    connectionString: connection_string
  });
  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    const applied_result = await client.query<{ name: string }>(
      "SELECT name FROM schema_migrations"
    );
    const applied_migrations = new Set(
      applied_result.rows.map((row) => row.name)
    );

    for (const entry of [...journal.entries].sort((left, right) => left.idx - right.idx)) {
      const file_name = `${entry.tag}.sql`;

      if (applied_migrations.has(file_name)) {
        continue;
      }

      const migration_path = fileURLToPath(
        new URL(file_name, migrations_directory)
      );
      const migration_sql = await readFile(migration_path, "utf8");
      const statements = migration_sql
        .split("--> statement-breakpoint")
        .map((statement) => statement.trim())
        .filter((statement) => statement.length > 0);

      await client.query("BEGIN");

      try {
        for (const statement of statements) {
          await client.query(statement);
        }

        await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [
          file_name
        ]);
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }
  } finally {
    client.release();
    await pool.end();
  }
}
