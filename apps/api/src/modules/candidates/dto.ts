import {
  candidate_detail_response_schema,
  candidate_list_response_schema,
  candidate_schema
} from "@candidate-tracker/shared";
import {
  conflict_and_not_found_error_responses,
  conflict_error_responses,
  default_error_responses,
  mutation_response_schema,
  not_found_error_responses
} from "../global-response";

export const candidate_list_route_response_schemas = {
  200: candidate_list_response_schema,
  ...default_error_responses
} as const;

export const create_candidate_route_response_schemas = {
  201: candidate_schema,
  ...conflict_error_responses
} as const;

export const candidate_detail_route_response_schemas = {
  200: candidate_detail_response_schema,
  ...not_found_error_responses
} as const;

export const update_candidate_route_response_schemas = {
  200: candidate_schema,
  ...conflict_and_not_found_error_responses
} as const;

export const delete_candidate_route_response_schemas = {
  200: mutation_response_schema,
  ...not_found_error_responses
} as const;
