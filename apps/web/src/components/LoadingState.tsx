type LoadingStateProps = {
  label: string;
  compact?: boolean;
};

export function LoadingState({
  label,
  compact = false
}: LoadingStateProps): JSX.Element {
  return (
    <section
      className={compact ? "loading-state loading-state-compact" : "loading-state"}
      aria-live="polite"
      aria-busy="true"
    >
      <span className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </section>
  );
}
