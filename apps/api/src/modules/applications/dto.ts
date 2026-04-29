import {
  application_detail_response_schema,
  application_list_response_schema
} from "@candidate-tracker/shared";
import {
  default_error_responses,
  mutation_response_schema,
  not_found_error_responses
} from "../global-response";

export const application_list_route_response_schemas = {
  200: application_list_response_schema,
  ...default_error_responses
} as const;

export const application_detail_route_response_schemas = {
  200: application_detail_response_schema,
  ...not_found_error_responses
} as const;

export const create_application_route_response_schemas = {
  201: application_detail_response_schema,
  ...not_found_error_responses
} as const;

export const update_application_route_response_schemas = {
  200: application_detail_response_schema,
  ...not_found_error_responses
} as const;

export const delete_application_route_response_schemas = {
  200: mutation_response_schema,
  ...not_found_error_responses
} as const;
