import type { SafeParseReturnType, ZodIssue } from "zod";

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

export function normalizeOptionalText(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

export function normalizeOptionalNumber(value: string): number | undefined {
  const trimmed = value.trim();
  return trimmed ? Number(trimmed) : undefined;
}

export function getFirstErrorMessage(
  result: SafeParseReturnType<unknown, unknown>
): string | undefined {
  return result.success ? undefined : result.error.issues[0]?.message;
}

export function mapZodIssuesToFieldErrors<T extends string>(
  issues: ZodIssue[]
): FieldErrors<T> {
  const field_errors: FieldErrors<T> = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (typeof field !== "string") {
      continue;
    }

    const typed_field = field as T;

    if (field_errors[typed_field]) {
      continue;
    }

    field_errors[typed_field] = issue.message;
  }

  return field_errors;
}

export function withFieldError<T extends string>(
  current: FieldErrors<T>,
  field: T,
  message: string | undefined
): FieldErrors<T> {
  const next = { ...current };

  if (message) {
    next[field] = message;
    return next;
  }

  delete next[field];
  return next;
}
