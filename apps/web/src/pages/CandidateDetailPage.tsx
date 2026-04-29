import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ApiError, delete_candidate, get_candidate, update_candidate } from "../api/client";
import { CandidateForm } from "../components/CandidateForm";
import { DeleteButton } from "../components/DeleteButton";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { StatusBadge } from "../components/StatusBadge";

export function CandidateDetailPage(): JSX.Element {
  const params = useParams();
  const navigate = useNavigate();
  const query_client = useQueryClient();
  const candidate_id = params.id ?? "";

  const candidate_query = useQuery({
    queryKey: ["candidate", candidate_id],
    queryFn: ({ signal }) => get_candidate(candidate_id, signal)
  });

  const update_mutation = useMutation({
    mutationFn: (payload: Parameters<typeof update_candidate>[1]) =>
      update_candidate(candidate_id, payload),
    onSuccess: async () => {
      await query_client.invalidateQueries({ queryKey: ["candidate", candidate_id] });
      await query_client.invalidateQueries({ queryKey: ["candidates"] });
      await query_client.invalidateQueries({ queryKey: ["dashboard"] });
      await query_client.invalidateQueries({ queryKey: ["applications"] });
    }
  });

  const delete_mutation = useMutation({
    mutationFn: () => delete_candidate(candidate_id),
    onSuccess: async () => {
      await query_client.invalidateQueries({ queryKey: ["candidates"] });
      await query_client.invalidateQueries({ queryKey: ["dashboard"] });
      await query_client.invalidateQueries({ queryKey: ["applications"] });
      navigate("/candidates");
    }
  });
  const retry_candidate = (): void => {
    void candidate_query.refetch();
  };

  if (candidate_query.isPending) {
    return <LoadingState label="Loading candidate..." />;
  }

  if (candidate_query.isError) {
    return (
      <ErrorState
        message="The candidate could not be loaded."
        onRetry={retry_candidate}
      />
    );
  }

  if (!candidate_query.data) {
    return (
      <ErrorState
        message="The candidate could not be loaded."
        onRetry={retry_candidate}
      />
    );
  }

  const { candidate, applications } = candidate_query.data;

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h2>{candidate.name}</h2>
          <p className="page-copy">{candidate.email}</p>
        </div>
        <DeleteButton
          label="Delete candidate"
          pending={delete_mutation.isPending}
          onConfirm={async () => {
            await delete_mutation.mutateAsync();
          }}
        />
      </div>

      <section className="detail-grid">
        <div className="panel">
          <div className="panel-header">
            <h3>Profile</h3>
          </div>
          <dl className="detail-list">
            <div>
              <dt>ID</dt>
              <dd>{candidate.id}</dd>
            </div>
            <div>
              <dt>Name</dt>
              <dd>{candidate.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{candidate.email}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{candidate.phone ?? "-"}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{candidate.location ?? "-"}</dd>
            </div>
            <div>
              <dt>LinkedIn</dt>
              <dd>
                {candidate.linkedin_url ? (
                  <a
                    className="table-link"
                    href={candidate.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {candidate.linkedin_url}
                  </a>
                ) : (
                  "-"
                )}
              </dd>
            </div>
            <div>
              <dt>Notes</dt>
              <dd>{candidate.notes ?? "-"}</dd>
            </div>
            <div>
              <dt>Created at</dt>
              <dd>{candidate.created_at}</dd>
            </div>
            <div>
              <dt>Updated at</dt>
              <dd>{candidate.updated_at}</dd>
            </div>
          </dl>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Edit candidate</h3>
          </div>
          <CandidateForm
            initial_values={{
              name: candidate.name,
              email: candidate.email,
              phone: candidate.phone ?? "",
              location: candidate.location ?? "",
              linkedin_url: candidate.linkedin_url ?? "",
              notes: candidate.notes ?? ""
            }}
            pending={update_mutation.isPending}
            submit_label="Save candidate"
            error_message={
              update_mutation.error instanceof ApiError
                ? update_mutation.error.message
                : null
            }
            onSubmit={async (payload) => {
              await update_mutation.mutateAsync(payload);
            }}
          />
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h3>Applications</h3>
        </div>
        {applications.length === 0 ? (
          <EmptyState
            title="No applications yet"
            description="Applications for this candidate will appear here."
          />
        ) : (
          <div className="table-shell">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job title</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Applied at</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((application) => (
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
                    <td>{application.applied_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
