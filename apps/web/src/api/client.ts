import {
  application_create_schema,
  application_detail_response_schema,
  application_list_query_schema,
  application_list_response_schema,
  candidate_create_schema,
  candidate_detail_response_schema,
  candidate_list_query_schema,
  candidate_list_response_schema,
  candidate_schema,
  dashboard_response_schema,
  error_response_schema,
  mutation_response_schema,
  type ApplicationCreate,
  type ApplicationDetailResponse,
  type ApplicationListQuery,
  type ApplicationListResponse,
  type CandidateCreate,
  type CandidateDetailResponse,
  type CandidateListQuery,
  type CandidateListResponse,
  type Candidate,
  type DashboardResponse
} from "@candidate-tracker/shared";
import type { ZodType } from "zod";

const api_base_url = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function build_query_string(
  params: Record<string, string | number | undefined>
): string {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  }

  const query_string = query.toString();

  return query_string ? `?${query_string}` : "";
}

async function request_json<T>(
  path: string,
  schema: ZodType<T>,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${api_base_url}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  const content_type = response.headers.get("content-type") ?? "";
  const payload = content_type.includes("application/json")
    ? ((await response.json()) as unknown)
    : ((await response.text()) || null);

  if (!response.ok) {
    const parsed_error = error_response_schema.safeParse(payload);
    throw new ApiError(
      response.status,
      parsed_error.success ? parsed_error.data.message : "Request failed"
    );
  }

  return schema.parse(payload);
}

export async function get_dashboard(signal?: AbortSignal): Promise<DashboardResponse> {
  return request_json(
    "/api/dashboard",
    dashboard_response_schema,
    signal ? { signal } : undefined
  );
}

export async function list_candidates(
  query: CandidateListQuery,
  signal?: AbortSignal
): Promise<CandidateListResponse> {
  const parsed_query = candidate_list_query_schema.parse(query);
  return request_json(
    `/api/candidates${build_query_string(parsed_query)}`,
    candidate_list_response_schema,
    signal ? { signal } : undefined
  );
}

export async function get_candidate(
  candidate_id: string,
  signal?: AbortSignal
): Promise<CandidateDetailResponse> {
  return request_json(
    `/api/candidates/${candidate_id}`,
    candidate_detail_response_schema,
    signal ? { signal } : undefined
  );
}

export async function create_candidate(
  payload: CandidateCreate
): Promise<Candidate> {
  return request_json("/api/candidates", candidate_schema, {
    method: "POST",
    body: JSON.stringify(candidate_create_schema.parse(payload))
  });
}

export async function update_candidate(
  candidate_id: string,
  payload: CandidateCreate
): Promise<Candidate> {
  return request_json(`/api/candidates/${candidate_id}`, candidate_schema, {
    method: "PATCH",
    body: JSON.stringify(candidate_create_schema.parse(payload))
  });
}

export async function delete_candidate(candidate_id: string): Promise<void> {
  await request_json(`/api/candidates/${candidate_id}`, mutation_response_schema, {
    method: "DELETE"
  });
}

export async function list_applications(
  query: ApplicationListQuery,
  signal?: AbortSignal
): Promise<ApplicationListResponse> {
  const parsed_query = application_list_query_schema.parse(query);
  return request_json(
    `/api/applications${build_query_string(parsed_query)}`,
    application_list_response_schema,
    signal ? { signal } : undefined
  );
}

export async function get_application(
  application_id: string,
  signal?: AbortSignal
): Promise<ApplicationDetailResponse> {
  return request_json(
    `/api/applications/${application_id}`,
    application_detail_response_schema,
    signal ? { signal } : undefined
  );
}

export async function create_application(
  payload: ApplicationCreate
): Promise<ApplicationDetailResponse> {
  return request_json("/api/applications", application_detail_response_schema, {
    method: "POST",
    body: JSON.stringify(application_create_schema.parse(payload))
  });
}

export async function update_application(
  application_id: string,
  payload: ApplicationCreate
): Promise<ApplicationDetailResponse> {
  return request_json(
    `/api/applications/${application_id}`,
    application_detail_response_schema,
    {
      method: "PATCH",
      body: JSON.stringify(application_create_schema.parse(payload))
    }
  );
}

export async function delete_application(application_id: string): Promise<void> {
  await request_json(`/api/applications/${application_id}`, mutation_response_schema, {
    method: "DELETE"
  });
}
