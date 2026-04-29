import {
  application_create_schema,
  application_list_query_schema,
  candidate_create_schema,
  dashboard_response_schema
} from "../index";
import { describe, expect, it } from "vitest";

describe("shared schemas", () => {
  it("accepts a valid candidate payload", () => {
    const result = candidate_create_schema.safeParse({
      name: "Alice Johnson",
      email: "alice@example.com",
      phone: "+1 555 1000",
      location: "Berlin",
      linkedin_url: "https://www.linkedin.com/in/alice-johnson",
      notes: "Strong backend profile"
    });

    expect(result.success).toBe(true);
  });

  it("rejects invalid candidate payloads with the expected messages", () => {
    const missing_name = candidate_create_schema.safeParse({
      name: "",
      email: "alice@example.com"
    });
    const invalid_email = candidate_create_schema.safeParse({
      name: "Alice Johnson",
      email: "not-an-email"
    });
    const invalid_phone = candidate_create_schema.safeParse({
      name: "Alice Johnson",
      email: "alice@example.com",
      phone: "abc123"
    });

    expect(missing_name.success).toBe(false);
    if (missing_name.success) {
      throw new Error("Expected candidate validation to fail");
    }
    expect(missing_name.error.issues[0]?.message).toBe("Name is required");
    expect(invalid_email.success).toBe(false);
    if (invalid_email.success) {
      throw new Error("Expected candidate validation to fail");
    }
    expect(invalid_email.error.issues[0]?.message).toBe(
      "Email must be a valid email address"
    );
    expect(invalid_phone.success).toBe(false);
    if (invalid_phone.success) {
      throw new Error("Expected candidate validation to fail");
    }
    expect(invalid_phone.error.issues[0]?.message).toBe(
      "Phone number can only include digits, spaces, parentheses, hyphens, and an optional leading +"
    );
  });

  it("accepts a valid application payload", () => {
    const result = application_create_schema.safeParse({
      candidate_id: "25dbce9c-a27a-4ebc-8166-b86584f2390c",
      job_title: "Frontend Engineer",
      company: "Henhouse Studio",
      status: "screening",
      applied_at: "2026-04-28",
      salary_expectation: 90000,
      source: "LinkedIn",
      notes: "Good product sense"
    });

    expect(result.success).toBe(true);
  });

  it("rejects invalid application payloads with the expected messages", () => {
    const missing_job_title = application_create_schema.safeParse({
      candidate_id: "25dbce9c-a27a-4ebc-8166-b86584f2390c",
      job_title: "",
      company: "Henhouse Studio",
      status: "screening",
      applied_at: "2026-04-28"
    });
    const invalid_date = application_create_schema.safeParse({
      candidate_id: "25dbce9c-a27a-4ebc-8166-b86584f2390c",
      job_title: "Frontend Engineer",
      company: "Henhouse Studio",
      status: "screening",
      applied_at: "04/28/2026"
    });

    expect(missing_job_title.success).toBe(false);
    if (missing_job_title.success) {
      throw new Error("Expected application validation to fail");
    }
    expect(missing_job_title.error.issues[0]?.message).toBe(
      "Job title is required"
    );
    expect(invalid_date.success).toBe(false);
    if (invalid_date.success) {
      throw new Error("Expected application validation to fail");
    }
    expect(invalid_date.error.issues[0]?.message).toBe(
      "Applied date must be in YYYY-MM-DD format"
    );
  });

  it("coerces valid list query params", () => {
    const result = application_list_query_schema.parse({
      page: "2",
      page_size: "10",
      q: "Alice",
      status: "applied",
      applied_from: "2026-04-01",
      applied_to: "2026-04-30"
    });

    expect(result.page).toBe(2);
    expect(result.page_size).toBe(10);
  });

  it("accepts a valid dashboard response shape", () => {
    const result = dashboard_response_schema.safeParse({
      total_candidates: 10,
      total_applications: 24,
      applications_by_status: [
        { status: "applied", count: 3 },
        { status: "screening", count: 4 }
      ],
      hired_this_month: 1,
      rejection_rate: 25,
      latest_applications: []
    });

    expect(result.success).toBe(true);
  });
});
