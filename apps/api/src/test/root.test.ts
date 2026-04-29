import { create_app } from "../app";
import { test_database } from "./setup";

describe("root route", () => {
  const app = create_app({
    database: test_database,
    logger: false
  });

  it("returns API metadata at GET /", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/"
    });

    const body = response.json();

    expect(response.statusCode).toBe(200);
    expect(body).toEqual({
      name: "candidate-tracker-api",
      status: "ok",
      api: {
        base_url: "/api",
        dashboard: "/api/dashboard",
        candidates: "/api/candidates",
        applications: "/api/applications"
      }
    });
  });
});
