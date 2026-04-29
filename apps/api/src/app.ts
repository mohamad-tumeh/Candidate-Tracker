import cors from "@fastify/cors";
import sensible from "@fastify/sensible";
import { error_response_schema } from "@candidate-tracker/shared";
import {
  serializerCompiler,
  validatorCompiler
} from "fastify-type-provider-zod";
import Fastify, { type FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import type { AppDatabase } from "./lib/db";
import { database } from "./lib/db";
import {
  AppError,
  has_status_code,
  is_app_error,
  is_postgres_error
} from "./lib/errors";
import { env } from "./lib/env";
import { register_application_routes } from "./modules/applications/routes";
import { register_candidate_routes } from "./modules/candidates/routes";
import { register_dashboard_routes } from "./modules/dashboard/routes";
import { register_root_routes } from "./modules/root";

type CreateAppOptions = {
  database?: AppDatabase;
  logger?: boolean;
};

const api_prefix = "/api";

type ValidationIssue = {
  instancePath?: string;
  message?: string;
};

function has_validation_errors(
  error: unknown
): error is { validation: ValidationIssue[] } {
  return (
    typeof error === "object" &&
    error !== null &&
    "validation" in error &&
    Array.isArray((error as { validation?: unknown }).validation)
  );
}

function build_validation_issues(issues: ValidationIssue[]) {
  return issues.map((issue) => ({
    path: issue.instancePath ?? "",
    message: issue.message ?? "Invalid request"
  }));
}

function build_error_response(
  message: string,
  issues?: Array<{ path: string; message: string }>
) {
  return error_response_schema.parse({
    message,
    issues
  });
}

function register_api_routes(
  app: FastifyInstance,
  active_database: AppDatabase
): void {
  app.register(
    async (api) => {
      register_dashboard_routes(api, active_database);
      register_candidate_routes(api, active_database);
      register_application_routes(api, active_database);
    },
    {
      prefix: api_prefix
    }
  );
}

export function create_app(options?: CreateAppOptions): FastifyInstance {
  const app = Fastify({
    logger: options?.logger ?? env.NODE_ENV !== "test"
  }).withTypeProvider<ZodTypeProvider>();
  const active_database = options?.database ?? database;

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.register(cors, {
    origin: true
  });
  app.register(sensible);

  app.setErrorHandler((error, _request, reply) => {
    if (has_validation_errors(error)) {
      reply.status(400).send(
        build_error_response(
          "Validation failed",
          build_validation_issues(error.validation)
        )
      );
      return;
    }

    if (is_app_error(error)) {
      reply
        .status(error.statusCode)
        .send(build_error_response(error.message, error.issues));
      return;
    }

    if (is_postgres_error(error) && error.code === "23505") {
      reply
        .status(409)
        .send(build_error_response("Candidate email already exists"));
      return;
    }

    if (has_status_code(error)) {
      reply
        .status(error.statusCode ?? 500)
        .send(build_error_response(error.message));
      return;
    }

    reply.status(500).send(build_error_response("Internal server error"));
  });

  register_root_routes(app);
  register_api_routes(app, active_database);

  return app;
}
