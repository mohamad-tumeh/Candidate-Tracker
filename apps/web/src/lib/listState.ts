type SearchParamValue = number | string | null | undefined;

export function parsePageParam(value: string | null): number {
  const parsed_value = Number(value);

  if (!Number.isInteger(parsed_value) || parsed_value < 1) {
    return 1;
  }

  return parsed_value;
}

export function mergeSearchParams(
  current: URLSearchParams,
  updates: Record<string, SearchParamValue>
): URLSearchParams {
  const next = new URLSearchParams(current);

  for (const [key, value] of Object.entries(updates)) {
    if (value === undefined || value === null || value === "") {
      next.delete(key);
      continue;
    }

    next.set(key, String(value));
  }

  return next;
}
