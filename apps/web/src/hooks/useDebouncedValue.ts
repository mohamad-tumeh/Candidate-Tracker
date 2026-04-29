import { useEffect, useState } from "react";

export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced_value, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout_id = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      window.clearTimeout(timeout_id);
    };
  }, [delay, value]);

  return debounced_value;
}
