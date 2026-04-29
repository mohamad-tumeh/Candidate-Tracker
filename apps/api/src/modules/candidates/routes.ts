import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import type { AppDatabase } from "../../lib/db";
import { create_candidates_controller } from "./controller";
import {
  candidate_detail_route_response_schemas,
  candidate_list_route_response_schemas,
  create_candidate_route_response_schemas,
  delete_candidate_route_response_schemas,
  update_candidate_route_response_schemas
} from "./dto";
import {
  candidate_create_schema,
  candidate_id_params_schema,
  candidate_list_query_schema,
  candidate_update_schema
} from "./request";
import { create_candidates_service } from "./service";

export function register_candidate_routes(
  app: FastifyInstance,
  database: AppDatabase
): void {
  const typed_app = app.withTypeProvider<ZodTypeProvider>();
  const service = create_candidates_service(database);
  const controller = create_candidates_controller(service);

  typed_app.get(
    "/candidates",
    {
      schema: {
        querystring: candidate_list_query_schema,
        response: candidate_list_route_response_schemas
      }
    },
    async (request) => controller.list(request.query)
  );

  typed_app.post(
    "/candidates",
    {
      schema: {
        body: candidate_create_schema,
        response: create_candidate_route_response_schemas
      }
    },
    async (request, reply) => {
      const response = await controller.create(request.body);
      return reply.code(response.status_code).send(response.body);
    }
  );

  typed_app.get(
    "/candidates/:id",
    {
      schema: {
        params: candidate_id_params_schema,
        response: candidate_detail_route_response_schemas
      }
    },
    async (request) => controller.get_by_id(request.params.id)
  );

  typed_app.patch(
    "/candidates/:id",
    {
      schema: {
        params: candidate_id_params_schema,
        body: candidate_update_schema,
        response: update_candidate_route_response_schemas
      }
    },
    async (request, reply) => {
      const response = await controller.update(request.params.id, request.body);
      return reply.code(response.status_code).send(response.body);
    }
  );

  typed_app.delete(
    "/candidates/:id",
    {
      schema: {
        params: candidate_id_params_schema,
        response: delete_candidate_route_response_schemas
      }
    },
    async (request, reply) => {
      const response = await controller.remove(request.params.id);
      return reply.code(response.status_code).send(response.body);
    }
  );
}
