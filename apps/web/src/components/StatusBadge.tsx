import type { Application } from "@candidate-tracker/shared";

type StatusBadgeProps = {
  status: Application["status"];
};

export function StatusBadge({ status }: StatusBadgeProps): JSX.Element {
  return <span className={`status-badge status-${status}`}>{status}</span>;
}
