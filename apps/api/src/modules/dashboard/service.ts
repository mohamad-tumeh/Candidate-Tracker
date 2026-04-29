import {
  application_status_values,
  type DashboardResponse
} from "@candidate-tracker/shared";
import { and, count, desc, eq, gte, isNull } from "drizzle-orm";
import type { AppDatabase } from "../../lib/db";
import { serialize_application_list_item } from "../../lib/serializers";
import { applications, candidates } from "../../lib/schema";

export function create_dashboard_service(database: AppDatabase) {
  return {
    async get_overview(): Promise<DashboardResponse> {
      const start_of_month = new Date();
      start_of_month.setUTCDate(1);
      start_of_month.setUTCHours(0, 0, 0, 0);

      const active_candidates_join = eq(applications.candidate_id, candidates.id);
      const active_candidate_filter = isNull(candidates.deleted_at);

      const [
        total_candidates_result,
        total_applications_result,
        applications_by_status_result,
        hired_this_month_result,
        rejected_result,
        latest_applications_result
      ] = await Promise.all([
        database
          .select({ total: count() })
          .from(candidates)
          .where(isNull(candidates.deleted_at)),
        database
          .select({ total: count() })
          .from(applications)
          .innerJoin(candidates, active_candidates_join)
          .where(active_candidate_filter),
        database
          .select({
            status: applications.status,
            count: count()
          })
          .from(applications)
          .innerJoin(candidates, active_candidates_join)
          .where(active_candidate_filter)
          .groupBy(applications.status),
        database
          .select({ total: count() })
          .from(applications)
          .innerJoin(candidates, active_candidates_join)
          .where(
            and(
              active_candidate_filter,
              eq(applications.status, "hired"),
              gte(applications.updated_at, start_of_month)
            )
          ),
        database
          .select({ total: count() })
          .from(applications)
          .innerJoin(candidates, active_candidates_join)
          .where(and(active_candidate_filter, eq(applications.status, "rejected"))),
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
          .innerJoin(candidates, active_candidates_join)
          .where(active_candidate_filter)
          .orderBy(desc(applications.created_at))
          .limit(5)
      ]);

      const total_candidates = Number(total_candidates_result[0]?.total ?? 0);
      const total_applications = Number(total_applications_result[0]?.total ?? 0);
      const rejected_total = Number(rejected_result[0]?.total ?? 0);
      const rejection_rate =
        total_applications === 0
          ? 0
          : Number(((rejected_total / total_applications) * 100).toFixed(1));
      const count_by_status = new Map(
        applications_by_status_result.map(
          (entry: {
            status: (typeof application_status_values)[number];
            count: number;
          }) => [entry.status, Number(entry.count)]
        )
      );

      return {
        total_candidates,
        total_applications,
        applications_by_status: application_status_values.map((status) => ({
          status,
          count: count_by_status.get(status) ?? 0
        })),
        hired_this_month: Number(hired_this_month_result[0]?.total ?? 0),
        rejection_rate,
        latest_applications: latest_applications_result.map((row) =>
          serialize_application_list_item(row.application, row.candidate)
        )
      };
    }
  };
}

export type DashboardService = ReturnType<typeof create_dashboard_service>;
