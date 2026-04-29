import { application_status_values } from "@candidate-tracker/shared";
import { create_database } from "./lib/db";
import { env } from "./lib/env";
import { applications, candidates } from "./lib/schema";

const seed_candidates = [
  {
    name: "Alice Johnson",
    email: "alice.johnson@example.com",
    phone: "+1 555 1001",
    location: "Berlin",
    linkedin_url: "https://www.linkedin.com/in/alice-johnson",
    notes: "Experienced full-stack candidate"
  },
  {
    name: "Marcus Lee",
    email: "marcus.lee@example.com",
    phone: "+1 555 1002",
    location: "London",
    linkedin_url: "https://www.linkedin.com/in/marcus-lee",
    notes: "Strong product engineering background"
  },
  {
    name: "Priya Nair",
    email: "priya.nair@example.com",
    phone: "+1 555 1003",
    location: "Bangalore",
    linkedin_url: "https://www.linkedin.com/in/priya-nair",
    notes: "Great communication in interviews"
  },
  {
    name: "Omar Haddad",
    email: "omar.haddad@example.com",
    phone: "+1 555 1004",
    location: "Amman",
    linkedin_url: "https://www.linkedin.com/in/omar-haddad",
    notes: "Strong TypeScript skills"
  },
  {
    name: "Sofia Martinez",
    email: "sofia.martinez@example.com",
    phone: "+1 555 1005",
    location: "Madrid",
    linkedin_url: "https://www.linkedin.com/in/sofia-martinez",
    notes: "Excellent frontend portfolio"
  },
  {
    name: "Daniel Kim",
    email: "daniel.kim@example.com",
    phone: "+1 555 1006",
    location: "Seoul",
    linkedin_url: "https://www.linkedin.com/in/daniel-kim",
    notes: "Interested in platform work"
  },
  {
    name: "Fatima Noor",
    email: "fatima.noor@example.com",
    phone: "+1 555 1007",
    location: "Dubai",
    linkedin_url: "https://www.linkedin.com/in/fatima-noor",
    notes: "Strong data product experience"
  },
  {
    name: "Jonah Patel",
    email: "jonah.patel@example.com",
    phone: "+1 555 1008",
    location: "Toronto",
    linkedin_url: "https://www.linkedin.com/in/jonah-patel",
    notes: "Calm, thoughtful interview style"
  },
  {
    name: "Elena Petrova",
    email: "elena.petrova@example.com",
    phone: "+1 555 1009",
    location: "Warsaw",
    linkedin_url: "https://www.linkedin.com/in/elena-petrova",
    notes: "Strong systems design answers"
  },
  {
    name: "Noah Williams",
    email: "noah.williams@example.com",
    phone: "+1 555 1010",
    location: "New York",
    linkedin_url: "https://www.linkedin.com/in/noah-williams",
    notes: "Great startup experience"
  }
] as const;

const company_names = [
  "Henhouse Studio",
  "North Ridge Labs",
  "Signal Works",
  "Bright Harbor",
  "Blue Current"
] as const;

const source_names = ["LinkedIn", "Referral", "Company site", "Recruiter"] as const;

function add_days(base: Date, days: number): string {
  const next = new Date(base);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

async function run_seed(): Promise<void> {
  const { database, pool } = create_database(env.DATABASE_URL);

  try {
    await database.delete(applications);
    await database.delete(candidates);

    const base_date = new Date("2026-01-15T00:00:00.000Z");

    for (const [candidate_index, candidate] of seed_candidates.entries()) {
      const [created_candidate] = await database
        .insert(candidates)
        .values(candidate)
        .returning();

      if (!created_candidate) {
        throw new Error("Candidate seed insert failed");
      }

      const application_total = 2 + (candidate_index % 3);

      for (let application_index = 0; application_index < application_total; application_index += 1) {
        const status =
          application_status_values[
            (candidate_index + application_index) % application_status_values.length
          ]!;
        const company =
          company_names[(candidate_index + application_index) % company_names.length]!;
        const source =
          source_names[(candidate_index + application_index) % source_names.length]!;

        await database.insert(applications).values({
          candidate_id: created_candidate.id,
          job_title: `${status === "hired" ? "Senior" : "Product"} Engineer ${
            application_index + 1
          }`,
          company,
          status,
          applied_at: add_days(base_date, candidate_index * 5 + application_index * 3),
          salary_expectation: 70000 + candidate_index * 3500 + application_index * 2000,
          source,
          notes: `Application ${application_index + 1} for ${candidate.name}`
        });
      }
    }
  } finally {
    await pool.end();
  }
}

void run_seed();
