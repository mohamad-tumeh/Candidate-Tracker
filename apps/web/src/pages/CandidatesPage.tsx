import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { startTransition, useDeferredValue, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { list_candidates } from "../api/client";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { ListSummaryBar } from "../components/ListSummaryBar";
import { LoadingState } from "../components/LoadingState";
import { PaginationControls } from "../components/PaginationControls";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { mergeSearchParams, parsePageParam } from "../lib/listState";

const PAGE_SIZE = 10;

export function CandidatesPage(): JSX.Element {
  const query_client = useQueryClient();
  const [search_params, setSearchParams] = useSearchParams();
  const page = parsePageParam(search_params.get("page"));
  const search_param = search_params.get("q") ?? "";
  const [search, setSearch] = useState(search_param);
  const deferred_search = useDeferredValue(search);
  const debounced_search = useDebouncedValue(deferred_search, 250);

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

  const candidates_query = useQuery({
    queryKey: ["candidates", search_param, page],
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      list_candidates(
        {
          page,
          page_size: PAGE_SIZE,
          q: search_param || undefined
        },
        signal
      )
  });

  useEffect(() => {
    const total_pages = candidates_query.data?.meta.total_pages ?? 0;

    if (page >= total_pages || total_pages === 0) {
      return;
    }

    void query_client.prefetchQuery({
      queryKey: ["candidates", search_param, page + 1],
      queryFn: ({ signal }) =>
        list_candidates(
          {
            page: page + 1,
            page_size: PAGE_SIZE,
            q: search_param || undefined
          },
          signal
        )
    });
  }, [candidates_query.data?.meta.total_pages, page, query_client, search_param]);

  const reset_filters = (): void => {
    setSearch("");
    startTransition(() => {
      setSearchParams(
        (current) =>
          mergeSearchParams(current, {
            q: undefined,
            page: 1
          }),
        { replace: true }
      );
    });
  };

  const active_filters = search_param ? [`Search: ${search_param}`] : [];
  const retry_candidates = (): void => {
    void candidates_query.refetch();
  };

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h2>Candidates</h2>
          <p className="page-copy">Manage candidate profiles and view their applications.</p>
        </div>
        <Link className="button button-primary" to="/candidates/new">
          <Plus size={16} aria-hidden="true" />
          <span>New candidate</span>
        </Link>
      </div>

      <div className="toolbar">
        <label className="search-field">
          <Search size={16} aria-hidden="true" />
          <input
            value={search}
            placeholder="Search name, email, location, or phone"
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>

      {candidates_query.isPending ? <LoadingState label="Loading candidates..." /> : null}
      {candidates_query.isError && !candidates_query.data ? (
        <ErrorState
          message="Candidates could not be loaded."
          onRetry={retry_candidates}
        />
      ) : null}
      {candidates_query.data ? (
        <ListSummaryBar
          total={candidates_query.data.meta.total}
          page={page}
          page_size={PAGE_SIZE}
          visible_count={candidates_query.data.items.length}
          item_label="candidates"
          active_filters={active_filters}
          is_fetching={candidates_query.isFetching}
          {...(active_filters.length > 0 ? { onReset: reset_filters } : {})}
        />
      ) : null}
      {candidates_query.data && candidates_query.data.items.length === 0 ? (
        <EmptyState
          title="No candidates found"
          description={
            active_filters.length > 0
              ? "Try clearing the active search to broaden the results."
              : "Create your first candidate to start building the pipeline."
          }
        />
      ) : null}
      {candidates_query.data && candidates_query.data.items.length > 0 ? (
        <>
          <div className="table-shell">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Location</th>
                </tr>
              </thead>
              <tbody>
                {candidates_query.data.items.map((candidate) => (
                  <tr key={candidate.id}>
                    <td>
                      <Link className="table-link" to={`/candidates/${candidate.id}`}>
                        {candidate.name}
                      </Link>
                    </td>
                    <td>{candidate.email}</td>
                    <td>{candidate.phone ?? "-"}</td>
                    <td>{candidate.location ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationControls
            page={page}
            total_pages={candidates_query.data.meta.total_pages}
            is_fetching={candidates_query.isFetching}
            onPrevious={() =>
              setSearchParams((current) => mergeSearchParams(current, { page: page - 1 }))
            }
            onNext={() =>
              setSearchParams((current) =>
                mergeSearchParams(current, {
                  page: Math.min(candidates_query.data.meta.total_pages || 1, page + 1)
                })
              )
            }
          />
        </>
      ) : null}
    </section>
  );
}
