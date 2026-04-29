import type { Application } from "@candidate-tracker/shared";
import { sql } from "drizzle-orm";
import type { AppDatabase } from "../lib/db";
import { apply_migrations } from "../lib/migrations";
import { applications, candidates } from "../lib/schema";

export async function migrate_database(
  connection_string: string
): Promise<void> {
  await apply_migrations(connection_string);
}

export async function reset_database(database: AppDatabase): Promise<void> {
  await database.execute(sql`TRUNCATE TABLE applications, candidates RESTART IDENTITY CASCADE`);
}

export async function seed_candidate(
  database: AppDatabase,
  overrides?: Partial<{
    name: string;
    email: string;
    phone: string | null;
    location: string | null;
    linkedin_url: string | null;
    notes: string | null;
  }>
) {
  const [candidate] = await database
    .insert(candidates)
    .values({
      name: overrides?.name ?? "Alice Johnson",
      email: overrides?.email ?? `alice-${Date.now()}@example.com`,
      phone: overrides?.phone ?? "+1 555 1111",
      location: overrides?.location ?? "Berlin",
      linkedin_url:
        overrides?.linkedin_url ?? "https://www.linkedin.com/in/alice-johnson",
      notes: overrides?.notes ?? "Candidate note"
    })
    .returning();

  if (!candidate) {
    throw new Error("Candidate seed insert failed");
  }

  return candidate;
}

export async function seed_application(
  database: AppDatabase,
  candidate_id: string,
  overrides?: Partial<{
    job_title: string;
    company: string;
    status: Application["status"];
    applied_at: string;
    salary_expectation: number | null;
    source: string | null;
    notes: string | null;
  }>
) {
  const [application] = await database
    .insert(applications)
    .values({
      candidate_id,
      job_title: overrides?.job_title ?? "Frontend Engineer",
      company: overrides?.company ?? "Henhouse Studio",
      status: overrides?.status ?? "applied",
      applied_at: overrides?.applied_at ?? "2026-04-01",
      salary_expectation: overrides?.salary_expectation ?? 85000,
      source: overrides?.source ?? "LinkedIn",
      notes: overrides?.notes ?? "Application note"
    })
    .returning();

  if (!application) {
    throw new Error("Application seed insert failed");
  }

  return application;
}
