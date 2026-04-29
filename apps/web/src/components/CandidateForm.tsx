import { candidate_create_schema, type CandidateCreate } from "@candidate-tracker/shared";
import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import {
  getFirstErrorMessage,
  mapZodIssuesToFieldErrors,
  normalizeOptionalText,
  type FieldErrors,
  withFieldError
} from "../lib/formValidation";

type CandidateFormValues = {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin_url: string;
  notes: string;
};

const candidate_form_fields = [
  "name",
  "email",
  "phone",
  "location",
  "linkedin_url",
  "notes"
] as const;

type CandidateFormField = (typeof candidate_form_fields)[number];

type CandidateFormProps = {
  initial_values?: CandidateFormValues;
  pending: boolean;
  submit_label: string;
  error_message: string | null;
  onSubmit: (payload: CandidateCreate) => Promise<void>;
};

function buildCandidatePayload(form_state: CandidateFormValues): CandidateCreate {
  return {
    name: form_state.name,
    email: form_state.email,
    phone: normalizeOptionalText(form_state.phone),
    location: normalizeOptionalText(form_state.location),
    linkedin_url: normalizeOptionalText(form_state.linkedin_url),
    notes: normalizeOptionalText(form_state.notes)
  };
}

function getCandidateFieldError(
  field: CandidateFormField,
  form_state: CandidateFormValues
): string | undefined {
  switch (field) {
    case "name":
      return getFirstErrorMessage(candidate_create_schema.shape.name.safeParse(form_state.name));
    case "email":
      return getFirstErrorMessage(candidate_create_schema.shape.email.safeParse(form_state.email));
    case "phone":
      return getFirstErrorMessage(
        candidate_create_schema.shape.phone.safeParse(
          normalizeOptionalText(form_state.phone)
        )
      );
    case "location":
      return getFirstErrorMessage(
        candidate_create_schema.shape.location.safeParse(
          normalizeOptionalText(form_state.location)
        )
      );
    case "linkedin_url":
      return getFirstErrorMessage(
        candidate_create_schema.shape.linkedin_url.safeParse(
          normalizeOptionalText(form_state.linkedin_url)
        )
      );
    case "notes":
      return getFirstErrorMessage(
        candidate_create_schema.shape.notes.safeParse(
          normalizeOptionalText(form_state.notes)
        )
      );
  }
}

function getCandidateServerFieldError(error_message: string | null): CandidateFormField | null {
  if (!error_message) {
    return null;
  }

  return /email/i.test(error_message) ? "email" : null;
}

export function CandidateForm({
  initial_values,
  pending,
  submit_label,
  error_message,
  onSubmit
}: CandidateFormProps): JSX.Element {
  const [form_state, setFormState] = useState<CandidateFormValues>(
    initial_values ?? {
      name: "",
      email: "",
      phone: "",
      location: "",
      linkedin_url: "",
      notes: ""
    }
  );
  const [field_errors, setFieldErrors] = useState<FieldErrors<CandidateFormField>>({});
  const [touched_fields, setTouchedFields] = useState<
    Partial<Record<CandidateFormField, boolean>>
  >({});

  useEffect(() => {
    const field = getCandidateServerFieldError(error_message);

    if (!field || !error_message) {
      return;
    }

    setTouchedFields((current) => ({ ...current, [field]: true }));
    setFieldErrors((current) => withFieldError(current, field, error_message));
  }, [error_message]);

  const updateField = <TField extends CandidateFormField>(
    field: TField,
    value: CandidateFormValues[TField]
  ): void => {
    const next_form_state = {
      ...form_state,
      [field]: value
    };

    setFormState(next_form_state);

    if (!touched_fields[field]) {
      return;
    }

    setFieldErrors((current) =>
      withFieldError(current, field, getCandidateFieldError(field, next_form_state))
    );
  };

  const handleFieldBlur = (field: CandidateFormField): void => {
    setTouchedFields((current) => ({ ...current, [field]: true }));
    setFieldErrors((current) =>
      withFieldError(current, field, getCandidateFieldError(field, form_state))
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload = buildCandidatePayload(form_state);
    const parsed = candidate_create_schema.safeParse(payload);

    if (!parsed.success) {
      setTouchedFields(
        Object.fromEntries(
          candidate_form_fields.map((field) => [field, true])
        ) as Partial<Record<CandidateFormField, boolean>>
      );
      setFieldErrors(mapZodIssuesToFieldErrors<CandidateFormField>(parsed.error.issues));
      return;
    }

    setFieldErrors({});
    await onSubmit(parsed.data);
  };

  const form_error_message =
    error_message && !getCandidateServerFieldError(error_message) ? error_message : null;

  return (
    <form className="form-panel" noValidate onSubmit={(event) => void handleSubmit(event)}>
      <div className="form-grid">
        <label className="field">
          <span className="field-label">Full name</span>
          <input
            autoComplete="name"
            className={field_errors.name ? "field-input-invalid" : undefined}
            value={form_state.name}
            aria-invalid={Boolean(field_errors.name)}
            aria-describedby={field_errors.name ? "candidate-name-error" : undefined}
            onBlur={() => handleFieldBlur("name")}
            onChange={(event) => updateField("name", event.target.value)}
          />
          {field_errors.name ? (
            <p id="candidate-name-error" className="field-error">
              {field_errors.name}
            </p>
          ) : null}
        </label>
        <label className="field">
          <span className="field-label">Email</span>
          <input
            type="email"
            autoComplete="email"
            className={field_errors.email ? "field-input-invalid" : undefined}
            value={form_state.email}
            aria-invalid={Boolean(field_errors.email)}
            aria-describedby={field_errors.email ? "candidate-email-error" : undefined}
            onBlur={() => handleFieldBlur("email")}
            onChange={(event) => updateField("email", event.target.value)}
          />
          {field_errors.email ? (
            <p id="candidate-email-error" className="field-error">
              {field_errors.email}
            </p>
          ) : null}
        </label>
        <label className="field">
          <span className="field-label">Phone</span>
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={30}
            className={field_errors.phone ? "field-input-invalid" : undefined}
            value={form_state.phone}
            aria-invalid={Boolean(field_errors.phone)}
            aria-describedby={field_errors.phone ? "candidate-phone-error" : undefined}
            placeholder="+1 555 1000"
            onBlur={() => handleFieldBlur("phone")}
            onChange={(event) => updateField("phone", event.target.value)}
          />
          {field_errors.phone ? (
            <p id="candidate-phone-error" className="field-error">
              {field_errors.phone}
            </p>
          ) : null}
        </label>
        <label className="field">
          <span className="field-label">Location</span>
          <input
            autoComplete="address-level2"
            className={field_errors.location ? "field-input-invalid" : undefined}
            value={form_state.location}
            aria-invalid={Boolean(field_errors.location)}
            aria-describedby={field_errors.location ? "candidate-location-error" : undefined}
            onBlur={() => handleFieldBlur("location")}
            onChange={(event) => updateField("location", event.target.value)}
          />
          {field_errors.location ? (
            <p id="candidate-location-error" className="field-error">
              {field_errors.location}
            </p>
          ) : null}
        </label>
        <label className="field field-span-2">
          <span className="field-label">LinkedIn URL</span>
          <input
            type="url"
            inputMode="url"
            autoComplete="url"
            maxLength={2000}
            className={field_errors.linkedin_url ? "field-input-invalid" : undefined}
            value={form_state.linkedin_url}
            aria-invalid={Boolean(field_errors.linkedin_url)}
            aria-describedby={
              field_errors.linkedin_url ? "candidate-linkedin-url-error" : undefined
            }
            onBlur={() => handleFieldBlur("linkedin_url")}
            onChange={(event) => updateField("linkedin_url", event.target.value)}
          />
          {field_errors.linkedin_url ? (
            <p id="candidate-linkedin-url-error" className="field-error">
              {field_errors.linkedin_url}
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
            aria-describedby={field_errors.notes ? "candidate-notes-error" : undefined}
            onBlur={() => handleFieldBlur("notes")}
            onChange={(event) => updateField("notes", event.target.value)}
          />
          {field_errors.notes ? (
            <p id="candidate-notes-error" className="field-error">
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
