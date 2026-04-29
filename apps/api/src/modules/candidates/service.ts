import type {
  CandidateCreate,
  CandidateDetailResponse,
  CandidateListQuery,
  CandidateListResponse,
  CandidateUpdate
} from "@candidate-tracker/shared";
import { and, count, desc, eq, ilike, isNull, ne, or } from "drizzle-orm";
import type { AppDatabase } from "../../lib/db";
import { AppError } from "../../lib/errors";
import { build_pagination_meta } from "../../lib/pagination";
import {
  serialize_application,
  serialize_candidate
} from "../../lib/serializers";
import { applications, candidates } from "../../lib/schema";

function normalize_optional_text(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

async function assert_unique_candidate_email(
  database: AppDatabase,
  email: string,
  excluded_candidate_id?: string
): Promise<void> {
  const email_filter = eq(candidates.email, email);
  const id_filter = excluded_candidate_id
    ? ne(candidates.id, excluded_candidate_id)
    : undefined;
  const existing = await database.query.candidates.findFirst({
    where: id_filter ? and(email_filter, id_filter) : email_filter
  });

  if (existing) {
    throw new AppError(409, "Candidate email already exists");
  }
}

export function create_candidates_service(database: AppDatabase) {
  return {
    async list(query: CandidateListQuery): Promise<CandidateListResponse> {
      const { page, page_size, q } = query;
      const search_term = q?.trim();
      const search_filter = search_term
        ? or(
            ilike(candidates.name, `%${search_term}%`),
            ilike(candidates.email, `%${search_term}%`),
            ilike(candidates.location, `%${search_term}%`),
            ilike(candidates.phone, `%${search_term}%`)
          )
        : undefined;
      const where_clause = search_filter
        ? and(isNull(candidates.deleted_at), search_filter)
        : isNull(candidates.deleted_at);

      const [items, total_result] = await Promise.all([
        database
          .select()
          .from(candidates)
          .where(where_clause)
          .orderBy(desc(candidates.created_at))
          .limit(page_size)
          .offset((page - 1) * page_size),
        database
          .select({ total: count() })
          .from(candidates)
          .where(where_clause)
      ]);

      const total = Number(total_result[0]?.total ?? 0);

      return {
        items: items.map(serialize_candidate),
        meta: build_pagination_meta(total, page, page_size)
      };
    },

    async create(payload: CandidateCreate) {
      const email = payload.email.trim();
      await assert_unique_candidate_email(database, email);

      const [created] = await database
        .insert(candidates)
        .values({
          name: payload.name.trim(),
          email,
          phone: normalize_optional_text(payload.phone),
          location: normalize_optional_text(payload.location),
          linkedin_url: normalize_optional_text(payload.linkedin_url),
          notes: normalize_optional_text(payload.notes)
        })
        .returning();

      if (!created) {
        throw new AppError(500, "Candidate could not be created");
      }

      return serialize_candidate(created);
    },

    async get_by_id(id: string): Promise<CandidateDetailResponse> {
      const candidate = await database.query.candidates.findFirst({
        where: and(eq(candidates.id, id), isNull(candidates.deleted_at))
      });

      if (!candidate) {
        throw new AppError(404, "Candidate not found");
      }

      const candidate_applications = await database
        .select()
        .from(applications)
        .where(eq(applications.candidate_id, candidate.id))
        .orderBy(desc(applications.applied_at), desc(applications.created_at));

      return {
        candidate: serialize_candidate(candidate),
        applications: candidate_applications.map(serialize_application)
      };
    },

    async update(id: string, payload: CandidateUpdate) {
      const existing = await database.query.candidates.findFirst({
        where: and(eq(candidates.id, id), isNull(candidates.deleted_at))
      });

      if (!existing) {
        throw new AppError(404, "Candidate not found");
      }

      const email = payload.email.trim();
      await assert_unique_candidate_email(database, email, id);

      const [updated] = await database
        .update(candidates)
        .set({
          name: payload.name.trim(),
          email,
          phone: normalize_optional_text(payload.phone),
          location: normalize_optional_text(payload.location),
          linkedin_url: normalize_optional_text(payload.linkedin_url),
          notes: normalize_optional_text(payload.notes)
        })
        .where(eq(candidates.id, id))
        .returning();

      if (!updated) {
        throw new AppError(404, "Candidate not found");
      }

      return serialize_candidate(updated);
    },

    async remove(id: string): Promise<{ success: true }> {
      const [deleted] = await database
        .update(candidates)
        .set({
          deleted_at: new Date()
        })
        .where(and(eq(candidates.id, id), isNull(candidates.deleted_at)))
        .returning({ id: candidates.id });

      if (!deleted) {
        throw new AppError(404, "Candidate not found");
      }

      return { success: true };
    }
  };
}

export type CandidatesService = ReturnType<typeof create_candidates_service>;
