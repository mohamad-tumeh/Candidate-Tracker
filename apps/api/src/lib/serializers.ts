import type {
  Application,
  ApplicationListItem,
  Candidate,
  CandidateReference
} from "@candidate-tracker/shared";
import type { InferSelectModel } from "drizzle-orm";
import { applications, candidates } from "./schema";

type CandidateRow = InferSelectModel<typeof candidates>;
type ApplicationRow = InferSelectModel<typeof applications>;

function to_datetime_string(value: Date): string {
  return value.toISOString();
}

function to_date_string(value: string | Date): string {
  if (typeof value === "string") {
    return value;
  }

  return value.toISOString().slice(0, 10);
}

export function serialize_candidate(row: CandidateRow): Candidate {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    location: row.location,
    linkedin_url: row.linkedin_url,
    notes: row.notes,
    created_at: to_datetime_string(row.created_at),
    updated_at: to_datetime_string(row.updated_at),
    deleted_at: row.deleted_at ? to_datetime_string(row.deleted_at) : null
  };
}

export function serialize_candidate_reference(
  row: Pick<CandidateRow, "id" | "name" | "email">
): CandidateReference {
  return {
    id: row.id,
    name: row.name,
    email: row.email
  };
}

export function serialize_application(row: ApplicationRow): Application {
  return {
    id: row.id,
    candidate_id: row.candidate_id,
    job_title: row.job_title,
    company: row.company,
    status: row.status,
    applied_at: to_date_string(row.applied_at),
    salary_expectation: row.salary_expectation,
    source: row.source,
    notes: row.notes,
    created_at: to_datetime_string(row.created_at),
    updated_at: to_datetime_string(row.updated_at)
  };
}

export function serialize_application_list_item(
  application: ApplicationRow,
  candidate: Pick<CandidateRow, "id" | "name" | "email">
): ApplicationListItem {
  return {
    ...serialize_application(application),
    candidate: serialize_candidate_reference(candidate)
  };
}
