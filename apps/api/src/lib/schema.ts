import {
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid
} from "drizzle-orm/pg-core";
import { application_status_values } from "@candidate-tracker/shared";

export const application_status_enum = pgEnum(
  "application_status",
  application_status_values
);

export const candidates = pgTable(
  "candidates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    location: text("location"),
    linkedin_url: text("linkedin_url"),
    notes: text("notes"),
    created_at: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    deleted_at: timestamp("deleted_at", { withTimezone: true })
  },
  (table) => ({
    email_unique: uniqueIndex("candidates_email_unique").on(table.email),
    name_index: index("candidates_name_idx").on(table.name),
    location_index: index("candidates_location_idx").on(table.location),
    phone_index: index("candidates_phone_idx").on(table.phone),
    deleted_at_index: index("candidates_deleted_at_idx").on(table.deleted_at)
  })
);

export const applications = pgTable(
  "applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    candidate_id: uuid("candidate_id")
      .notNull()
      .references(() => candidates.id, { onDelete: "restrict" }),
    job_title: text("job_title").notNull(),
    company: text("company").notNull(),
    status: application_status_enum("status").notNull(),
    applied_at: date("applied_at").notNull(),
    salary_expectation: integer("salary_expectation"),
    source: text("source"),
    notes: text("notes"),
    created_at: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  (table) => ({
    candidate_id_index: index("applications_candidate_id_idx").on(
      table.candidate_id
    ),
    status_index: index("applications_status_idx").on(table.status),
    applied_at_index: index("applications_applied_at_idx").on(table.applied_at),
    company_index: index("applications_company_idx").on(table.company),
    job_title_index: index("applications_job_title_idx").on(table.job_title),
    source_index: index("applications_source_idx").on(table.source)
  })
);
