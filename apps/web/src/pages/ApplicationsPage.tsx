import { application_status_values } from "@candidate-tracker/shared";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { startTransition, useDeferredValue, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { list_applications } from "../api/client";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { ListSummaryBar } from "../components/ListSummaryBar";
import { LoadingState } from "../components/LoadingState";
import { PaginationControls } from "../components/PaginationControls";
import { StatusBadge } from "../components/StatusBadge";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { mergeSearchParams, parsePageParam } from "../lib/listState";

const PAGE_SIZE = 10;

export function ApplicationsPage(): JSX.Element {
  const query_client = useQueryClient();
  const [search_params, setSearchParams] = useSearchParams();
  const page = parsePageParam(search_params.get("page"));
  const search_param = search_params.get("q") ?? "";
  const status_param = search_params.get("status") ?? "";
  const applied_from_param = search_params.get("applied_from") ?? "";
  const applied_to_param = search_params.get("applied_to") ?? "";
  const [search, setSearch] = useState(search_param);
  const deferred_search = useDeferredValue(search);
  const debounced_search = useDebouncedValue(deferred_search, 300);

  useEffect(() => {
    setSearch(search_param);
  }, [search_param]);

  useEffect(() => {
    const normalized_search = debounced_search.trim();

    if (normalized_search === search_param) {
      return;
    }

    startTransition(() => {
      setSearchParams(
        (current) =>
          mergeSearchParams(current, {
            q: normalized_search || undefined,
            page: 1
          }),
        { replace: true }
      );
    });
  }, [debounced_search, search_param, setSearchParams]);

  const applications_query = useQuery({
    queryKey: [
      "applications",
      search_param,
      status_param,
      applied_from_param,
      applied_to_param,
      page
    ],
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      list_applications(
        {
          page,
          page_size: PAGE_SIZE,
          q: search_param || undefined,
          status: status_param
            ? (status_param as (typeof application_status_values)[number])
            : undefined,
          applied_from: applied_from_param || undefined,
          applied_to: applied_to_param || undefined
        },
        signal
      )
  });

  useEffect(() => {
    const total_pages = applications_query.data?.meta.total_pages ?? 0;

    if (page >= total_pages || total_pages === 0) {
      return;
    }

    void query_client.prefetchQuery({
      queryKey: [
        "applications",
        search_param,
        status_param,
        applied_from_param,
        applied_to_param,
        page + 1
      ],
      queryFn: ({ signal }) =>
        list_applications(
          {
            page: page + 1,
            page_size: PAGE_SIZE,
            q: search_param || undefined,
            status: status_param
              ? (status_param as (typeof application_status_values)[number])
              : undefined,
            applied_from: applied_from_param || undefined,
            applied_to: applied_to_param || undefined
          },
          signal
        )
    });
  }, [
    applications_query.data?.meta.total_pages,
    applied_from_param,
    applied_to_param,
    page,
    query_client,
    search_param,
    status_param
  ]);

  const update_filters = (
    updates: Partial<{
      q: string | undefined;
      status: string | undefined;
      applied_from: string | undefined;
      applied_to: string | undefined;
      page: number;
    }>
  ): void => {
    startTransition(() => {
      setSearchParams((current) => mergeSearchParams(current, updates), {
        replace: true
      });
    });
  };

  const reset_filters = (): void => {
    setSearch("");
    update_filters({
      q: undefined,
      status: undefined,
      applied_from: undefined,
      applied_to: undefined,
      page: 1
    });
  };

  const active_filters = [
    search_param ? `Search: ${search_param}` : null,
    status_param ? `Status: ${status_param}` : null,
    applied_from_param ? `From: ${applied_from_param}` : null,
    applied_to_param ? `To: ${applied_to_param}` : null
  ].filter((value): value is string => Boolean(value));
  const retry_applications = (): void => {
    void applications_query.refetch();
  };

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h2>Applications</h2>
          <p className="page-copy">Search across applications and linked candidate fields.</p>
        </div>
        <Link className="button button-primary" to="/applications/new">
          <Plus size={16} aria-hidden="true" />
          <span>New application</span>
        </Link>
      </div>

      <div className="toolbar toolbar-grid">
        <label className="search-field">
          <Search size={16} aria-hidden="true" />
          <input
            value={search}
            placeholder="Search job title, company, source, notes, candidate name, email, or location"
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label className="field">
          <span className="field-label">Status</span>
          <select
            value={status_param}
            onChange={(event) =>
              update_filters({
                status: event.target.value || undefined,
                page: 1
              })
            }
          >
            <option value="">All statuses</option>
            {application_status_values.map((status_option) => (
              <option key={status_option} value={status_option}>
                {status_option}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field-label">Applied from</span>
          <input
            type="date"
            value={applied_from_param}
            onChange={(event) =>
              update_filters({
                applied_from: event.target.value || undefined,
                page: 1
              })
            }
          />
        </label>
        <label className="field">
          <span className="field-label">Applied to</span>
          <input
            type="date"
            value={applied_to_param}
            onChange={(event) =>
              update_filters({
                applied_to: event.target.value || undefined,
                page: 1
              })
            }
          />
        </label>
      </div>

      {applications_query.isPending ? (
        <LoadingState label="Loading applications..." />
      ) : null}
      {applications_query.isError && !applications_query.data ? (
        <ErrorState
          message="Applications could not be loaded."
          onRetry={retry_applications}
        />
      ) : null}
      {applications_query.data ? (
        <ListSummaryBar
          total={applications_query.data.meta.total}
          page={page}
          page_size={PAGE_SIZE}
          visible_count={applications_query.data.items.length}
          item_label="applications"
          active_filters={active_filters}
          is_fetching={applications_query.isFetching}
          {...(active_filters.length > 0 ? { onReset: reset_filters } : {})}
        />
      ) : null}
      {applications_query.data && applications_query.data.items.length === 0 ? (
        <EmptyState
          title="No applications found"
          description={
            active_filters.length > 0
              ? "Adjust or clear the active filters to broaden the results."
              : "Create the first application to start tracking the hiring pipeline."
          }
        />
      ) : null}
      {applications_query.data && applications_query.data.items.length > 0 ? (
        <>
          <div className="table-shell">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job title</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Candidate</th>
                  <th>Applied at</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {applications_query.data.items.map((application) => (
                  <tr key={application.id}>
                    <td>
                      <Link className="table-link" to={`/applications/${application.id}`}>
                        {application.job_title}
                      </Link>
                    </td>
                    <td>{application.company}</td>
                    <td>
                      <StatusBadge status={application.status} />
                    </td>
                    <td>
                      <Link className="table-link" to={`/candidates/${application.candidate.id}`}>
                        {application.candidate.name}
                      </Link>
                    </td>
                    <td>{application.applied_at}</td>
                    <td>{application.source ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationControls
            page={page}
            total_pages={applications_query.data.meta.total_pages}
            is_fetching={applications_query.isFetching}
            onPrevious={() => update_filters({ page: page - 1 })}
            onNext={() =>
              update_filters({
                page: Math.min(applications_query.data.meta.total_pages || 1, page + 1)
              })
            }
          />
        </>
      ) : null}
    </section>
  );
}
