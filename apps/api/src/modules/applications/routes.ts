import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import type { AppDatabase } from "../../lib/db";
import { create_applications_controller } from "./controller";
import {
  application_detail_route_response_schemas,
  application_list_route_response_schemas,
  create_application_route_response_schemas,
  delete_application_route_response_schemas,
  update_application_route_response_schemas
} from "./dto";
import {
  application_create_schema,
  application_id_params_schema,
  application_list_query_schema
} from "./request";
import { create_applications_service } from "./service";

export function register_application_routes(
  app: FastifyInstance,
  database: AppDatabase
): void {
  const typed_app = app.withTypeProvider<ZodTypeProvider>();
  const service = create_applications_service(database);
  const controller = create_applications_controller(service);

  typed_app.get(
    "/applications",
    {
      schema: {
        querystring: application_list_query_schema,
        response: application_list_route_response_schemas
      }
    },
    async (request) => controller.list(request.query)
  );

  typed_app.get(
    "/applications/:id",
    {
      schema: {
        params: application_id_params_schema,
        response: application_detail_route_response_schemas
      }
    },
    async (request) => controller.get_by_id(request.params.id)
  );

  typed_app.post(
    "/applications",
    {
      schema: {
        body: application_create_schema,
        response: create_application_route_response_schemas
      }
    },
    async (request, reply) => {
      const response = await controller.create(request.body);
      return reply.code(response.status_code).send(response.body);
    }
  );

  typed_app.patch(
    "/applications/:id",
    {
      schema: {
        params: application_id_params_schema,
        body: application_create_schema,
        response: update_application_route_response_schemas
      }
    },
    async (request, reply) => {
      const response = await controller.update(request.params.id, request.body);
      return reply.code(response.status_code).send(response.body);
    }
  );

  typed_app.delete(
    "/applications/:id",
    {
      schema: {
        params: application_id_params_schema,
        response: delete_application_route_response_schemas
      }
    },
    async (request, reply) => {
      const response = await controller.remove(request.params.id);
      return reply.code(response.status_code).send(response.body);
    }
  );
}
