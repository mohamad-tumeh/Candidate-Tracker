import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { error_response_schema } from "./global-response";

const root_response_schema = z.object({
  name: z.literal("candidate-tracker-api"),
  status: z.literal("ok"),
  api: z.object({
    base_url: z.literal("/api"),
    dashboard: z.literal("/api/dashboard"),
    candidates: z.literal("/api/candidates"),
    applications: z.literal("/api/applications")
  })
});

const root_response = {
  name: "candidate-tracker-api",
  status: "ok",
  api: {
    base_url: "/api",
    dashboard: "/api/dashboard",
    candidates: "/api/candidates",
    applications: "/api/applications"
  }
} as const;

export function register_root_routes(app: FastifyInstance): void {
  const typed_app = app.withTypeProvider<ZodTypeProvider>();

  typed_app.get(
    "/",
    {
      schema: {
        response: {
          200: root_response_schema,
          500: error_response_schema
        }
      }
    },
    async () => root_response
  );
}
