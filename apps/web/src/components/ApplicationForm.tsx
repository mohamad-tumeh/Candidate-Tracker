import {
  application_create_schema,
  application_status_values,
  type ApplicationCreate,
  type CandidateReference
} from "@candidate-tracker/shared";
import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { CandidatePicker } from "./CandidatePicker";
import {
  getFirstErrorMessage,
  mapZodIssuesToFieldErrors,
  normalizeOptionalNumber,
  normalizeOptionalText,
  type FieldErrors,
  withFieldError
} from "../lib/formValidation";

type ApplicationFormValues = {
  candidate_id: string;
  candidate_label: string;
  job_title: string;
  company: string;
  status: ApplicationCreate["status"];
  applied_at: string;
  salary_expectation: string;
  source: string;
  notes: string;
};

const application_form_fields = [
  "candidate_id",
  "job_title",
  "company",
  "status",
  "applied_at",
  "salary_expectation",
  "source",
  "notes"
] as const;

type ApplicationFormField = (typeof application_form_fields)[number];

type ApplicationFormProps = {
  initial_values?: ApplicationFormValues;
  pending: boolean;
  submit_label: string;
  error_message: string | null;
  onSubmit: (payload: ApplicationCreate) => Promise<void>;
};

function buildApplicationPayload(form_state: ApplicationFormValues): ApplicationCreate {
  return {
    candidate_id: form_state.candidate_id,
    job_title: form_state.job_title,
    company: form_state.company,
    status: form_state.status,
    applied_at: form_state.applied_at,
    salary_expectation: normalizeOptionalNumber(form_state.salary_expectation),
    source: normalizeOptionalText(form_state.source),
    notes: normalizeOptionalText(form_state.notes)
  };
}

function getApplicationFieldError(
  field: ApplicationFormField,
  form_state: ApplicationFormValues
): string | undefined {
  switch (field) {
    case "candidate_id":
      return getFirstErrorMessage(
        application_create_schema.shape.candidate_id.safeParse(form_state.candidate_id)
      );
    case "job_title":
      return getFirstErrorMessage(
        application_create_schema.shape.job_title.safeParse(form_state.job_title)
      );
    case "company":
      return getFirstErrorMessage(
        application_create_schema.shape.company.safeParse(form_state.company)
      );
    case "status":
      return getFirstErrorMessage(
        application_create_schema.shape.status.safeParse(form_state.status)
      );
    case "applied_at":
      if (!form_state.applied_at.trim()) {
        return "Applied date is required";
      }

      return getFirstErrorMessage(
        application_create_schema.shape.applied_at.safeParse(form_state.applied_at)
      );
    case "salary_expectation":
      return getFirstErrorMessage(
        application_create_schema.shape.salary_expectation.safeParse(
          normalizeOptionalNumber(form_state.salary_expectation)
        )
      );
    case "source":
      return getFirstErrorMessage(
        application_create_schema.shape.source.safeParse(
          normalizeOptionalText(form_state.source)
        )
      );
    case "notes":
      return getFirstErrorMessage(
        application_create_schema.shape.notes.safeParse(
          normalizeOptionalText(form_state.notes)
        )
      );
  }
}

function getApplicationServerFieldError(
  error_message: string | null
): ApplicationFormField | null {
  if (!error_message) {
    return null;
  }

  return /candidate/i.test(error_message) ? "candidate_id" : null;
}

export function ApplicationForm({
  initial_values,
  pending,
  submit_label,
  error_message,
  onSubmit
}: ApplicationFormProps): JSX.Element {
  const [form_state, setFormState] = useState<ApplicationFormValues>(
    initial_values ?? {
      candidate_id: "",
      candidate_label: "",
      job_title: "",
      company: "",
      status: "applied",
      applied_at: "",
      salary_expectation: "",
      source: "",
      notes: ""
    }
  );
  const [field_errors, setFieldErrors] = useState<FieldErrors<ApplicationFormField>>(
    {}
  );
  const [touched_fields, setTouchedFields] = useState<
    Partial<Record<ApplicationFormField, boolean>>
  >({});

  useEffect(() => {
    const field = getApplicationServerFieldError(error_message);

    if (!field || !error_message) {
      return;
    }

    setTouchedFields((current) => ({ ...current, [field]: true }));
    setFieldErrors((current) => withFieldError(current, field, error_message));
  }, [error_message]);

  const updateField = <TField extends keyof ApplicationFormValues>(
    field: TField,
    value: ApplicationFormValues[TField]
  ): void => {
    const next_form_state = {
      ...form_state,
      [field]: value
    };

    setFormState(next_form_state);

    if (
      field in touched_fields &&
      touched_fields[field as ApplicationFormField]
    ) {
      const typed_field = field as ApplicationFormField;
      setFieldErrors((current) =>
        withFieldError(current, typed_field, getApplicationFieldError(typed_field, next_form_state))
      );
    }
  };

  const handleFieldBlur = (field: ApplicationFormField): void => {
    setTouchedFields((current) => ({ ...current, [field]: true }));
    setFieldErrors((current) =>
      withFieldError(current, field, getApplicationFieldError(field, form_state))
    );
  };

  const handleCandidateSelect = (candidate: CandidateReference): void => {
    const next_form_state = {
      ...form_state,
      candidate_id: candidate.id,
      candidate_label: `${candidate.name} (${candidate.email})`
    };

    setFormState(next_form_state);
    setFieldErrors((current) => withFieldError(current, "candidate_id", undefined));
    setTouchedFields((current) => ({ ...current, candidate_id: true }));
  };

  const handleCandidateTextChange = (value: string): void => {
    const next_form_state = {
      ...form_state,
      candidate_id: "",
      candidate_label: value
    };

    setFormState(next_form_state);

    if (!touched_fields.candidate_id) {
      return;
    }

    setFieldErrors((current) =>
      withFieldError(
        current,
        "candidate_id",
        getApplicationFieldError("candidate_id", next_form_state)
      )
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload = buildApplicationPayload(form_state);
    const parsed = application_create_schema.safeParse(payload);

    if (!parsed.success) {
      const next_field_errors = mapZodIssuesToFieldErrors<ApplicationFormField>(
        parsed.error.issues
      );

      if (!form_state.applied_at.trim()) {
        next_field_errors.applied_at = "Applied date is required";
      }

      setTouchedFields(
        Object.fromEntries(
          application_form_fields.map((field) => [field, true])
        ) as Partial<Record<ApplicationFormField, boolean>>
      );
      setFieldErrors(next_field_errors);
      return;
    }

    setFieldErrors({});
    await onSubmit(parsed.data);
  };

  const form_error_message =
    error_message && !getApplicationServerFieldError(error_message) ? error_message : null;

  return (
    <form className="form-panel" noValidate onSubmit={(event) => void handleSubmit(event)}>
      <div className="form-grid">
        <div className="field field-span-2">
          <CandidatePicker
            value={form_state.candidate_id}
            label={form_state.candidate_label}
            error_message={field_errors.candidate_id}
            onSelect={handleCandidateSelect}
            onChangeText={handleCandidateTextChange}
            onBlur={() => handleFieldBlur("candidate_id")}
            disabled={pending}
          />
        </div>
        <label className="field">
          <span className="field-label">Job title</span>
          <input
            className={field_errors.job_title ? "field-input-invalid" : undefined}
            value={form_state.job_title}
            aria-invalid={Boolean(field_errors.job_title)}
            aria-describedby={field_errors.job_title ? "application-job-title-error" : undefined}
            onBlur={() => handleFieldBlur("job_title")}
            onChange={(event) => updateField("job_title", event.target.value)}
          />
          {field_errors.job_title ? (
            <p id="application-job-title-error" className="field-error">
              {field_errors.job_title}
            </p>
          ) : null}
        </label>
        <label className="field">
          <span className="field-label">Company</span>
          <input
            className={field_errors.company ? "field-input-invalid" : undefined}
            value={form_state.company}
            aria-invalid={Boolean(field_errors.company)}
            aria-describedby={field_errors.company ? "application-company-error" : undefined}
            onBlur={() => handleFieldBlur("company")}
            onChange={(event) => updateField("company", event.target.value)}
          />
          {field_errors.company ? (
            <p id="application-company-error" className="field-error">
              {field_errors.company}
            </p>
          ) : null}
        </label>
        <label className="field">
          <span className="field-label">Status</span>
          <select
            className={field_errors.status ? "field-input-invalid" : undefined}
            value={form_state.status}
            aria-invalid={Boolean(field_errors.status)}
            aria-describedby={field_errors.status ? "application-status-error" : undefined}
            onBlur={() => handleFieldBlur("status")}
            onChange={(event) =>
              updateField("status", event.target.value as ApplicationCreate["status"])
            }
          >
            {application_status_values.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {field_errors.status ? (
            <p id="application-status-error" className="field-error">
              {field_errors.status}
            </p>
          ) : null}
        </label>
        <label className="field">
          <span className="field-label">Applied at</span>
          <input
            type="date"
            className={field_errors.applied_at ? "field-input-invalid" : undefined}
            value={form_state.applied_at}
            aria-invalid={Boolean(field_errors.applied_at)}
            aria-describedby={field_errors.applied_at ? "application-applied-at-error" : undefined}
            onBlur={() => handleFieldBlur("applied_at")}
            onChange={(event) => updateField("applied_at", event.target.value)}
          />
          {field_errors.applied_at ? (
            <p id="application-applied-at-error" className="field-error">
              {field_errors.applied_at}
            </p>
          ) : null}
        </label>
        <label className="field">
          <span className="field-label">Salary expectation</span>
          <input
            type="number"
            min="0"
            step="1"
            className={field_errors.salary_expectation ? "field-input-invalid" : undefined}
            value={form_state.salary_expectation}
            aria-invalid={Boolean(field_errors.salary_expectation)}
            aria-describedby={
              field_errors.salary_expectation
                ? "application-salary-expectation-error"
                : undefined
            }
            onBlur={() => handleFieldBlur("salary_expectation")}
            onChange={(event) => updateField("salary_expectation", event.target.value)}
          />
          {field_errors.salary_expectation ? (
            <p id="application-salary-expectation-error" className="field-error">
              {field_errors.salary_expectation}
            </p>
          ) : null}
        </label>
        <label className="field">
          <span className="field-label">Source</span>
          <input
            maxLength={2000}
            className={field_errors.source ? "field-input-invalid" : undefined}
            value={form_state.source}
            aria-invalid={Boolean(field_errors.source)}
            aria-describedby={field_errors.source ? "application-source-error" : undefined}
            onBlur={() => handleFieldBlur("source")}
            onChange={(event) => updateField("source", event.target.value)}
          />
          {field_errors.source ? (
            <p id="application-source-error" className="field-error">
              {field_errors.source}
            </p>
          ) : null}
        </label>
        <label className="field field-span-2">
          <span className="field-label">Notes</span>
          <textarea
            rows={5}
            maxLength={2000}
            className={field_errors.notes ? "field-input-invalid" : undefined}
            value={form_state.notes}
            aria-invalid={Boolean(field_errors.notes)}
            aria-describedby={field_errors.notes ? "application-notes-error" : undefined}
            onBlur={() => handleFieldBlur("notes")}
            onChange={(event) => updateField("notes", event.target.value)}
          />
          {field_errors.notes ? (
            <p id="application-notes-error" className="field-error">
              {field_errors.notes}
            </p>
          ) : null}
        </label>
      </div>
      {form_error_message ? <p className="form-message">{form_error_message}</p> : null}
      <button type="submit" className="button button-primary" disabled={pending}>
        <Save size={16} aria-hidden="true" />
        <span>{pending ? "Saving..." : submit_label}</span>
      </button>
    </form>
  );
}
