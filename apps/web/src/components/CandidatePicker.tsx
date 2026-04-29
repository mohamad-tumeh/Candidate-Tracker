import type { CandidateReference } from "@candidate-tracker/shared";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { list_candidates } from "../api/client";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

type CandidatePickerProps = {
  value: string;
  label: string;
  error_message: string | undefined;
  onSelect: (candidate: CandidateReference) => void;
  onChangeText: (value: string) => void;
  onBlur: (() => void) | undefined;
  disabled: boolean;
};

export function CandidatePicker({
  value,
  label,
  error_message,
  onSelect,
  onChangeText,
  onBlur,
  disabled
}: CandidatePickerProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(label);
  const close_timeout_id = useRef<number | null>(null);
  const debounced_search = useDebouncedValue(search, 250);

  useEffect(() => {
    setSearch(label);
  }, [label]);

  useEffect(() => {
    return () => {
      if (close_timeout_id.current !== null) {
        window.clearTimeout(close_timeout_id.current);
      }
    };
  }, []);

  const clearCloseTimeout = (): void => {
    if (close_timeout_id.current !== null) {
      window.clearTimeout(close_timeout_id.current);
      close_timeout_id.current = null;
    }
  };

  const candidates_query = useQuery({
    queryKey: ["candidate-options", debounced_search],
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      list_candidates(
        {
          page: 1,
          page_size: 10,
          q: debounced_search.trim() || undefined
        },
        signal
      ),
    enabled: open
  });

  return (
    <div className="candidate-picker">
      <label className="field-label" htmlFor="candidate-search">
        Candidate
      </label>
      <div className={error_message ? "search-field search-field-invalid" : "search-field"}>
        <Search size={16} aria-hidden="true" />
        <input
          id="candidate-search"
          value={search}
          disabled={disabled}
          autoComplete="off"
          placeholder="Search candidates"
          aria-invalid={Boolean(error_message)}
          aria-describedby={error_message ? "candidate-search-error" : undefined}
          onFocus={() => {
            clearCloseTimeout();
            setOpen(true);
          }}
          onBlur={() => {
            clearCloseTimeout();
            close_timeout_id.current = window.setTimeout(() => {
              setOpen(false);

              if (onBlur) {
                onBlur();
              }
            }, 120);
          }}
          onChange={(event) => {
            const next_value = event.target.value;

            setSearch(next_value);
            onChangeText(next_value);
            setOpen(true);
          }}
        />
      </div>
      {error_message ? (
        <p id="candidate-search-error" className="field-error">
          {error_message}
        </p>
      ) : null}
      <input type="hidden" value={value} readOnly />
      {open ? (
        <div className="picker-results">
          {candidates_query.isPending ? <p>Loading candidates...</p> : null}
          {candidates_query.isError ? <p>Could not load candidates.</p> : null}
          {candidates_query.data?.items.map((candidate) => (
            <button
              key={candidate.id}
              type="button"
              className="picker-option"
              onMouseDown={(event) => {
                event.preventDefault();
                clearCloseTimeout();
                onSelect({
                  id: candidate.id,
                  name: candidate.name,
                  email: candidate.email
                });
                setSearch(`${candidate.name} (${candidate.email})`);
                setOpen(false);
              }}
            >
              <span>{candidate.name}</span>
              <span>{candidate.email}</span>
            </button>
          ))}
          {candidates_query.data && candidates_query.data.items.length === 0 ? (
            <p>No candidates match this search.</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
