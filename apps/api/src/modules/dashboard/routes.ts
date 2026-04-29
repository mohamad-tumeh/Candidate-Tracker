import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import type { AppDatabase } from "../../lib/db";
import { create_dashboard_controller } from "./controller";
import { dashboard_route_response_schemas } from "./dto";
import { dashboard_route_request_schema } from "./request";
import { create_dashboard_service } from "./service";

export function register_dashboard_routes(
  app: FastifyInstance,
  database: AppDatabase
): void {
  const typed_app = app.withTypeProvider<ZodTypeProvider>();
  const service = create_dashboard_service(database);
  const controller = create_dashboard_controller(service);

  typed_app.get(
    "/dashboard",
    {
      schema: {
        ...dashboard_route_request_schema,
        response: dashboard_route_response_schemas
      }
    },
    async () => controller.get_overview()
  );
}
