import { create_app } from "../app";
import { test_database } from "./setup";
import { seed_candidate } from "./helpers";

describe("candidate routes", () => {
  const app = create_app({
    database: test_database,
    logger: false
  });

  it("creates a candidate with a valid body", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/candidates",
      payload: {
        name: "Alice Johnson",
        email: "alice@example.com",
        phone: "+1 555 1111",
        location: "Berlin",
        linkedin_url: "https://www.linkedin.com/in/alice-johnson",
        notes: "Strong backend profile"
      }
    });

    expect(response.statusCode).toBe(201);
  });

  it("returns 400 when the candidate body is invalid", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/candidates",
      payload: {
        name: "",
        email: "invalid"
      }
    });

    expect(response.statusCode).toBe(400);
  });

  it("returns 409 when the candidate email already exists", async () => {
    await seed_candidate(test_database, {
      email: "alice@example.com"
    });

    const response = await app.inject({
      method: "POST",
      url: "/api/candidates",
      payload: {
        name: "Alice Johnson",
        email: "alice@example.com"
      }
    });

    expect(response.statusCode).toBe(409);
  });

  it("returns a paginated candidate list and filters by name", async () => {
    await seed_candidate(test_database, {
      name: "Alice Johnson",
      email: "alice@example.com"
    });
    await seed_candidate(test_database, {
      name: "Marcus Lee",
      email: "marcus@example.com"
    });

    const response = await app.inject({
      method: "GET",
      url: "/api/candidates?page=1&page_size=10&q=Alice"
    });

    const body = response.json();

    expect(response.statusCode).toBe(200);
    expect(body.meta.page).toBe(1);
    expect(body.items).toHaveLength(1);
    expect(body.items[0]?.name).toBe("Alice Johnson");
  });
});
