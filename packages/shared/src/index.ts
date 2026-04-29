import { z } from "zod";

export const application_status_values = [
  "applied",
  "screening",
  "interview",
  "offer",
  "hired",
  "rejected"
] as const;

const iso_datetime_schema = z.string().datetime({ offset: true });
const date_schema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Applied date must be in YYYY-MM-DD format");

const optional_text_input_schema = z
  .string()
  .trim()
  .max(2000, "Must be 2000 characters or fewer")
  .optional();

const phone_input_schema = z
  .string()
  .trim()
  .max(30, "Phone number must be 30 characters or fewer")
  .regex(
    /^\+?[\d\s().-]+$/,
    "Phone number can only include digits, spaces, parentheses, hyphens, and an optional leading +"
  )
  .refine((value) => {
    const digit_count = value.replace(/\D/g, "").length;
    return digit_count >= 7 && digit_count <= 15;
  }, "Phone number must contain 7 to 15 digits");

const optional_phone_input_schema = z.preprocess(
  (value) => {
    if (typeof value !== "string") {
      return value;
    }

    return value.trim() === "" ? undefined : value;
  },
  phone_input_schema.optional()
);

const nullable_text_schema = z.string().nullable();

const pagination_query_schema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(50).default(10)
});

export const candidate_schema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
  phone: nullable_text_schema,
  location: nullable_text_schema,
  linkedin_url: nullable_text_schema,
  notes: nullable_text_schema,
  created_at: iso_datetime_schema,
  updated_at: iso_datetime_schema,
  deleted_at: iso_datetime_schema.nullable()
});

export const candidate_reference_schema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email()
});

export const candidate_create_schema = z.object({
  name: z
    .string({ required_error: "Name is required" })
    .trim()
    .min(1, "Name is required"),
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .min(1, "Email is required")
    .email("Email must be a valid email address"),
  phone: optional_phone_input_schema,
  location: optional_text_input_schema,
  linkedin_url: z
    .string()
    .trim()
    .url("LinkedIn URL must be a valid URL")
    .max(2000, "Must be 2000 characters or fewer")
    .optional(),
  notes: optional_text_input_schema
});

export const candidate_update_schema = candidate_create_schema;

export const candidate_list_query_schema = pagination_query_schema.extend({
  q: z.string().trim().optional()
});

export const application_schema = z.object({
  id: z.string().uuid(),
  candidate_id: z.string().uuid(),
  job_title: z.string(),
  company: z.string(),
  status: z.enum(application_status_values),
  applied_at: date_schema,
  salary_expectation: z.number().int().nullable(),
  source: nullable_text_schema,
  notes: nullable_text_schema,
  created_at: iso_datetime_schema,
  updated_at: iso_datetime_schema
});

export const application_create_schema = z.object({
  candidate_id: z
    .string({ required_error: "Candidate is required" })
    .uuid("Candidate is required"),
  job_title: z
    .string({ required_error: "Job title is required" })
    .trim()
    .min(1, "Job title is required"),
  company: z
    .string({ required_error: "Company is required" })
    .trim()
    .min(1, "Company is required"),
  status: z.enum(application_status_values),
  applied_at: date_schema,
  salary_expectation: z
    .number()
    .int("Salary expectation must be a whole number")
    .nonnegative("Salary expectation must be zero or greater")
    .optional(),
  source: optional_text_input_schema,
  notes: optional_text_input_schema
});

export const application_update_schema = application_create_schema;

export const application_list_query_schema = pagination_query_schema.extend({
  q: z.string().trim().optional(),
  status: z.enum(application_status_values).optional(),
  applied_from: date_schema.optional(),
  applied_to: date_schema.optional()
});

export const application_list_item_schema = application_schema.extend({
  candidate: candidate_reference_schema
});

export const pagination_meta_schema = z.object({
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  page_size: z.number().int().positive(),
  total_pages: z.number().int().nonnegative()
});

export const candidate_list_response_schema = z.object({
  items: z.array(candidate_schema),
  meta: pagination_meta_schema
});

export const candidate_detail_response_schema = z.object({
  candidate: candidate_schema,
  applications: z.array(application_schema)
});

export const application_list_response_schema = z.object({
  items: z.array(application_list_item_schema),
  meta: pagination_meta_schema
});

export const application_detail_response_schema = z.object({
  application: application_list_item_schema
});

export const mutation_response_schema = z.object({
  success: z.literal(true)
});

export const applications_by_status_schema = z.object({
  status: z.enum(application_status_values),
  count: z.number().int().nonnegative()
});

export const dashboard_response_schema = z.object({
  total_candidates: z.number().int().nonnegative(),
  total_applications: z.number().int().nonnegative(),
  applications_by_status: z.array(applications_by_status_schema),
  hired_this_month: z.number().int().nonnegative(),
  rejection_rate: z.number().nonnegative(),
  latest_applications: z.array(application_list_item_schema)
});

export const error_issue_schema = z.object({
  path: z.string(),
  message: z.string()
});

export const error_response_schema = z.object({
  message: z.string(),
  issues: z.array(error_issue_schema).optional()
});

export type Candidate = z.infer<typeof candidate_schema>;
export type CandidateCreate = z.infer<typeof candidate_create_schema>;
export type CandidateUpdate = z.infer<typeof candidate_update_schema>;
export type CandidateListQuery = z.infer<typeof candidate_list_query_schema>;
export type CandidateListResponse = z.infer<typeof candidate_list_response_schema>;
export type CandidateDetailResponse = z.infer<typeof candidate_detail_response_schema>;
export type CandidateReference = z.infer<typeof candidate_reference_schema>;

export type Application = z.infer<typeof application_schema>;
export type ApplicationCreate = z.infer<typeof application_create_schema>;
export type ApplicationUpdate = z.infer<typeof application_update_schema>;
export type ApplicationListQuery = z.infer<typeof application_list_query_schema>;
export type ApplicationListItem = z.infer<typeof application_list_item_schema>;
export type ApplicationListResponse = z.infer<typeof application_list_response_schema>;
export type ApplicationDetailResponse = z.infer<typeof application_detail_response_schema>;

export type DashboardResponse = z.infer<typeof dashboard_response_schema>;
export type ErrorResponse = z.infer<typeof error_response_schema>;
