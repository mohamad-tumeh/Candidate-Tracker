import { RotateCcw } from "lucide-react";

type ErrorStateProps = {
  message: string;
  onRetry: () => void;
};

export function ErrorState({
  message,
  onRetry
}: ErrorStateProps): JSX.Element {
  return (
    <section className="error-state" role="alert">
      <p>{message}</p>
      <button type="button" className="button button-secondary" onClick={onRetry}>
        <RotateCcw size={16} aria-hidden="true" />
        <span>Retry</span>
      </button>
    </section>
  );
}
