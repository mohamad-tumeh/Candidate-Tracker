import type {
  ApplicationCreate,
  ApplicationDetailResponse,
  ApplicationListQuery,
  ApplicationListResponse
} from "@candidate-tracker/shared";
import { and, count, desc, eq, gte, ilike, isNull, lte, or } from "drizzle-orm";
import type { AppDatabase } from "../../lib/db";
import { AppError } from "../../lib/errors";
import { build_pagination_meta } from "../../lib/pagination";
import { serialize_application_list_item } from "../../lib/serializers";
import { applications, candidates } from "../../lib/schema";

function normalize_optional_text(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function create_applications_service(database: AppDatabase) {
  async function get_active_candidate(candidate_id: string) {
    return database.query.candidates.findFirst({
      where: and(eq(candidates.id, candidate_id), isNull(candidates.deleted_at))
    });
  }

  return {
    async list(query: ApplicationListQuery): Promise<ApplicationListResponse> {
      const { page, page_size, q, status, applied_from, applied_to } = query;
      const search_term = q?.trim();
      const search_filter = search_term
        ? or(
            ilike(applications.job_title, `%${search_term}%`),
            ilike(applications.company, `%${search_term}%`),
            ilike(applications.source, `%${search_term}%`),
            ilike(applications.notes, `%${search_term}%`),
            ilike(candidates.name, `%${search_term}%`),
            ilike(candidates.email, `%${search_term}%`),
            ilike(candidates.location, `%${search_term}%`)
          )
        : undefined;
      const status_filter = status ? eq(applications.status, status) : undefined;
      const applied_from_filter = applied_from
        ? gte(applications.applied_at, applied_from)
        : undefined;
      const applied_to_filter = applied_to
        ? lte(applications.applied_at, applied_to)
        : undefined;
      const where_clause = and(
        isNull(candidates.deleted_at),
        search_filter,
        status_filter,
        applied_from_filter,
        applied_to_filter
      );

      const [items, total_result] = await Promise.all([
        database
          .select({
            application: applications,
            candidate: {
              id: candidates.id,
              name: candidates.name,
              email: candidates.email
            }
          })
          .from(applications)
          .innerJoin(candidates, eq(applications.candidate_id, candidates.id))
          .where(where_clause)
          .orderBy(desc(applications.created_at))
          .limit(page_size)
          .offset((page - 1) * page_size),
        database
          .select({ total: count() })
          .from(applications)
          .innerJoin(candidates, eq(applications.candidate_id, candidates.id))
          .where(where_clause)
      ]);

      const total = Number(total_result[0]?.total ?? 0);

      return {
        items: items.map((row) =>
          serialize_application_list_item(row.application, row.candidate)
        ),
        meta: build_pagination_meta(total, page, page_size)
      };
    },

    async get_by_id(id: string): Promise<ApplicationDetailResponse> {
      const row = await database
        .select({
          application: applications,
          candidate: {
            id: candidates.id,
            name: candidates.name,
            email: candidates.email
          }
        })
        .from(applications)
        .innerJoin(candidates, eq(applications.candidate_id, candidates.id))
        .where(and(eq(applications.id, id), isNull(candidates.deleted_at)))
        .limit(1);

      const result = row[0];

      if (!result) {
        throw new AppError(404, "Application not found");
      }

      return {
        application: serialize_application_list_item(
          result.application,
          result.candidate
        )
      };
    },

    async create(payload: ApplicationCreate): Promise<ApplicationDetailResponse> {
      const candidate = await get_active_candidate(payload.candidate_id);

      if (!candidate) {
        throw new AppError(404, "Candidate not found");
      }

      const [created] = await database
        .insert(applications)
        .values({
          candidate_id: payload.candidate_id,
          job_title: payload.job_title.trim(),
          company: payload.company.trim(),
          status: payload.status,
          applied_at: payload.applied_at,
          salary_expectation: payload.salary_expectation ?? null,
          source: normalize_optional_text(payload.source),
          notes: normalize_optional_text(payload.notes)
        })
        .returning();

      if (!created) {
        throw new AppError(500, "Application could not be created");
      }

      return {
        application: serialize_application_list_item(created, candidate)
      };
    },

    async update(
      id: string,
      payload: ApplicationCreate
    ): Promise<ApplicationDetailResponse> {
      const existing = await database.query.applications.findFirst({
        where: eq(applications.id, id)
      });

      if (!existing) {
        throw new AppError(404, "Application not found");
      }

      const candidate = await get_active_candidate(payload.candidate_id);

      if (!candidate) {
        throw new AppError(404, "Candidate not found");
      }

      const [updated] = await database
        .update(applications)
        .set({
          candidate_id: payload.candidate_id,
          job_title: payload.job_title.trim(),
          company: payload.company.trim(),
          status: payload.status,
          applied_at: payload.applied_at,
          salary_expectation: payload.salary_expectation ?? null,
          source: normalize_optional_text(payload.source),
          notes: normalize_optional_text(payload.notes)
        })
        .where(eq(applications.id, id))
        .returning();

      if (!updated) {
        throw new AppError(404, "Application not found");
      }

      return {
        application: serialize_application_list_item(updated, candidate)
      };
    },

    async remove(id: string): Promise<{ success: true }> {
      const [deleted] = await database
        .delete(applications)
        .where(eq(applications.id, id))
        .returning({ id: applications.id });

      if (!deleted) {
        throw new AppError(404, "Application not found");
      }

      return { success: true };
    }
  };
}

export type ApplicationsService = ReturnType<typeof create_applications_service>;
