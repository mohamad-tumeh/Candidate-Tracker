import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ApiError, create_candidate } from "../api/client";
import { CandidateForm } from "../components/CandidateForm";

export function CandidateCreatePage(): JSX.Element {
  const navigate = useNavigate();
  const query_client = useQueryClient();
  const create_mutation = useMutation({
    mutationFn: create_candidate,
    onSuccess: async (candidate) => {
      await query_client.invalidateQueries({ queryKey: ["candidates"] });
      await query_client.invalidateQueries({ queryKey: ["dashboard"] });
      navigate(`/candidates/${candidate.id}`);
    }
  });

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h2>New candidate</h2>
          <p className="page-copy">Create a candidate profile with all required fields.</p>
        </div>
      </div>
      <CandidateForm
        pending={create_mutation.isPending}
        submit_label="Create candidate"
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
