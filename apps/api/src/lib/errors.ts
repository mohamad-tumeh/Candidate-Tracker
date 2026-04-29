import type { ErrorResponse } from "@candidate-tracker/shared";

export class AppError extends Error {
  readonly statusCode: number;
  readonly issues?: ErrorResponse["issues"];

  constructor(
    statusCode: number,
    message: string,
    issues?: ErrorResponse["issues"]
  ) {
    super(message);
    this.statusCode = statusCode;
    this.issues = issues;
  }
}

export function is_app_error(error: unknown): error is AppError {
  return error instanceof AppError;
}

type ErrorWithStatus = Error & { statusCode?: number };

export function has_status_code(error: unknown): error is ErrorWithStatus {
  return (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    typeof (error as { statusCode?: unknown }).statusCode === "number"
  );
}

type PostgresError = Error & { code?: string; constraint?: string };

export function is_postgres_error(error: unknown): error is PostgresError {
  return typeof error === "object" && error !== null && "code" in error;
}
