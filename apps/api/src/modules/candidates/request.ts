import {
  candidate_create_schema,
  candidate_list_query_schema,
  candidate_update_schema
} from "@candidate-tracker/shared";
import { z } from "zod";

export {
  candidate_create_schema,
  candidate_list_query_schema,
  candidate_update_schema
};

export const candidate_id_params_schema = z.object({
  id: z.string().uuid("Candidate id must be a valid UUID")
});
