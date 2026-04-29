import { dashboard_response_schema } from "@candidate-tracker/shared";
import { default_error_responses } from "../global-response";

export const dashboard_route_response_schemas = {
  200: dashboard_response_schema,
  ...default_error_responses
} as const;
