import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ApiError, create_application } from "../api/client";
import { ApplicationForm } from "../components/ApplicationForm";

export function ApplicationCreatePage(): JSX.Element {
  const navigate = useNavigate();
  const query_client = useQueryClient();
  const create_mutation = useMutation({
    mutationFn: create_application,
    onSuccess: async (result) => {
      await query_client.invalidateQueries({ queryKey: ["applications"] });
      await query_client.invalidateQueries({ queryKey: ["dashboard"] });
      await query_client.invalidateQueries({ queryKey: ["candidates"] });
      navigate(`/applications/${result.application.id}`);
    }
  });

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h2>New application</h2>
          <p className="page-copy">Attach a job application to an existing candidate.</p>
        </div>
      </div>
      <ApplicationForm
        pending={create_mutation.isPending}
        submit_label="Create application"
        error_message={
          create_mutation.error instanceof ApiError
            ? create_mutation.error.message
            : null
        }
        onSubmit={async (payload) => {
          await create_mutation.mutateAsync(payload);
        }}
      />
    </section>
  );
}
