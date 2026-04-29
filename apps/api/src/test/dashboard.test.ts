import { create_app } from "../app";
import { test_database } from "./setup";
import { seed_application, seed_candidate } from "./helpers";

describe("dashboard route", () => {
  const app = create_app({
    database: test_database,
    logger: false
  });

  it("returns the required dashboard metrics with the correct types", async () => {
    const candidate = await seed_candidate(test_database, {
      email: "alice@example.com"
    });

    await seed_application(test_database, candidate.id, {
      status: "hired"
    });
    await seed_application(test_database, candidate.id, {
      status: "rejected",
      company: "North Ridge Labs"
    });

    const response = await app.inject({
      method: "GET",
      url: "/api/dashboard"
    });

    const body = response.json();

    expect(response.statusCode).toBe(200);
    expect(typeof body.total_candidates).toBe("number");
    expect(typeof body.total_applications).toBe("number");
    expect(Array.isArray(body.applications_by_status)).toBe(true);
    expect(typeof body.hired_this_month).toBe("number");
    expect(typeof body.rejection_rate).toBe("number");
    expect(Array.isArray(body.latest_applications)).toBe(true);
  });
});
