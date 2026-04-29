import { create_app } from "../app";
import { test_database } from "./setup";
import { seed_application, seed_candidate } from "./helpers";

describe("application routes", () => {
  const app = create_app({
    database: test_database,
    logger: false
  });

  it("searches applications by candidate name", async () => {
    const candidate = await seed_candidate(test_database, {
      name: "Alice Johnson",
      email: "alice@example.com"
    });

    await seed_application(test_database, candidate.id, {
      job_title: "Frontend Engineer"
    });

    const response = await app.inject({
      method: "GET",
      url: "/api/applications?page=1&page_size=10&q=Alice"
    });

    const body = response.json();

    expect(response.statusCode).toBe(200);
    expect(body.items).toHaveLength(1);
    expect(body.items[0]?.candidate.name).toBe("Alice Johnson");
  });

  it("creates an application with a valid candidate_id", async () => {
    const candidate = await seed_candidate(test_database);

    const response = await app.inject({
      method: "POST",
      url: "/api/applications",
      payload: {
        candidate_id: candidate.id,
        job_title: "Frontend Engineer",
        company: "Henhouse Studio",
        status: "applied",
        applied_at: "2026-04-28",
        salary_expectation: 90000,
        source: "LinkedIn",
        notes: "Great profile"
      }
    });

    expect(response.statusCode).toBe(201);
  });

  it("returns 400 when required application fields are missing", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/applications",
      payload: {
        company: "Henhouse Studio"
      }
    });

    expect(response.statusCode).toBe(400);
  });

  it("returns 404 when candidate_id does not exist", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/applications",
      payload: {
        candidate_id: "25dbce9c-a27a-4ebc-8166-b86584f2390c",
        job_title: "Frontend Engineer",
        company: "Henhouse Studio",
        status: "applied",
        applied_at: "2026-04-28"
      }
    });

    expect(response.statusCode).toBe(404);
  });

  it("updates an application when the id exists", async () => {
    const candidate = await seed_candidate(test_database);
    const application = await seed_application(test_database, candidate.id);

    const response = await app.inject({
      method: "PATCH",
      url: `/api/applications/${application.id}`,
      payload: {
        candidate_id: candidate.id,
        job_title: "Senior Frontend Engineer",
        company: "Henhouse Studio",
        status: "interview",
        applied_at: "2026-04-28",
        salary_expectation: 95000,
        source: "Referral",
        notes: "Moved to interview stage"
      }
    });

    expect(response.statusCode).toBe(200);
  });

  it("returns 404 when the application id does not exist", async () => {
    const candidate = await seed_candidate(test_database);

    const response = await app.inject({
      method: "PATCH",
      url: "/api/applications/25dbce9c-a27a-4ebc-8166-b86584f2390c",
      payload: {
        candidate_id: candidate.id,
        job_title: "Senior Frontend Engineer",
        company: "Henhouse Studio",
        status: "interview",
        applied_at: "2026-04-28"
      }
    });

    expect(response.statusCode).toBe(404);
  });
});
