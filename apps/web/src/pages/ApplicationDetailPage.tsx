import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ApiError,
  delete_application,
  get_application,
  update_application
} from "../api/client";
import { ApplicationForm } from "../components/ApplicationForm";
import { DeleteButton } from "../components/DeleteButton";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { StatusBadge } from "../components/StatusBadge";

export function ApplicationDetailPage(): JSX.Element {
  const params = useParams();
  const navigate = useNavigate();
  const query_client = useQueryClient();
  const application_id = params.id ?? "";

  const application_query = useQuery({
    queryKey: ["application", application_id],
    queryFn: ({ signal }) => get_application(application_id, signal)
  });

  const update_mutation = useMutation({
    mutationFn: (payload: Parameters<typeof update_application>[1]) =>
      update_application(application_id, payload),
    onSuccess: async () => {
      await query_client.invalidateQueries({
        queryKey: ["application", application_id]
      });
      await query_client.invalidateQueries({ queryKey: ["applications"] });
      await query_client.invalidateQueries({ queryKey: ["dashboard"] });
      await query_client.invalidateQueries({ queryKey: ["candidate"] });
    }
  });

  const delete_mutation = useMutation({
    mutationFn: () => delete_application(application_id),
    onSuccess: async () => {
      await query_client.invalidateQueries({ queryKey: ["applications"] });
      await query_client.invalidateQueries({ queryKey: ["dashboard"] });
      await query_client.invalidateQueries({ queryKey: ["candidate"] });
      navigate("/applications");
    }
  });
  const retry_application = (): void => {
    void application_query.refetch();
  };

  if (application_query.isPending) {
    return <LoadingState label="Loading application..." />;
  }

  if (application_query.isError) {
    return (
      <ErrorState
        message="The application could not be loaded."
        onRetry={retry_application}
      />
    );
  }

  if (!application_query.data) {
    return (
      <ErrorState
        message="The application could not be loaded."
        onRetry={retry_application}
      />
    );
  }

  const { application } = application_query.data;

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h2>{application.job_title}</h2>
          <p className="page-copy">{application.company}</p>
        </div>
        <DeleteButton
          label="Delete application"
          pending={delete_mutation.isPending}
          onConfirm={async () => {
            await delete_mutation.mutateAsync();
          }}
        />
      </div>

      <section className="detail-grid">
        <div className="panel">
          <div className="panel-header">
            <h3>Application details</h3>
          </div>
          <dl className="detail-list">
            <div>
              <dt>ID</dt>
              <dd>{application.id}</dd>
            </div>
            <div>
              <dt>Candidate ID</dt>
              <dd>{application.candidate_id}</dd>
            </div>
            <div>
              <dt>Job title</dt>
              <dd>{application.job_title}</dd>
            </div>
            <div>
              <dt>Company</dt>
              <dd>{application.company}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <StatusBadge status={application.status} />
              </dd>
            </div>
            <div>
              <dt>Applied at</dt>
              <dd>{application.applied_at}</dd>
            </div>
            <div>
              <dt>Candidate</dt>
              <dd>
                <Link className="table-link" to={`/candidates/${application.candidate.id}`}>
                  {application.candidate.name} ({application.candidate.email})
                </Link>
              </dd>
            </div>
            <div>
              <dt>Salary expectation</dt>
              <dd>{application.salary_expectation ?? "-"}</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>{application.source ?? "-"}</dd>
            </div>
            <div>
              <dt>Notes</dt>
              <dd>{application.notes ?? "-"}</dd>
            </div>
            <div>
              <dt>Created at</dt>
              <dd>{application.created_at}</dd>
            </div>
            <div>
              <dt>Updated at</dt>
              <dd>{application.updated_at}</dd>
            </div>
          </dl>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Edit application</h3>
          </div>
          <p className="back-link-row">
            <Link className="table-link" to={`/candidates/${application.candidate.id}`}>
              View parent candidate
            </Link>
          </p>
          <ApplicationForm
            initial_values={{
              candidate_id: application.candidate_id,
              candidate_label: `${application.candidate.name} (${application.candidate.email})`,
              job_title: application.job_title,
              company: application.company,
              status: application.status,
              applied_at: application.applied_at,
              salary_expectation: application.salary_expectation
                ? String(application.salary_expectation)
                : "",
              source: application.source ?? "",
              notes: application.notes ?? ""
            }}
            pending={update_mutation.isPending}
            submit_label="Save application"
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
    </section>
  );
}
