import {
  application_create_schema,
  application_list_query_schema
} from "@candidate-tracker/shared";
import { z } from "zod";

export { application_create_schema, application_list_query_schema };

export const application_id_params_schema = z.object({
  id: z.string().uuid("Application id must be a valid UUID")
});
