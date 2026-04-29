import {
  error_response_schema,
  mutation_response_schema
} from "@candidate-tracker/shared";

export { error_response_schema, mutation_response_schema };

export const default_error_responses = {
  400: error_response_schema,
  500: error_response_schema
} as const;

export const not_found_error_responses = {
  ...default_error_responses,
  404: error_response_schema
} as const;

export const conflict_error_responses = {
  ...default_error_responses,
  409: error_response_schema
} as const;

export const conflict_and_not_found_error_responses = {
  ...not_found_error_responses,
  409: error_response_schema
} as const;
