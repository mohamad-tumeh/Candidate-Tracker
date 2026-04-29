type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({
  title,
  description
}: EmptyStateProps): JSX.Element {
  return (
    <section className="empty-state">
      <h2>{title}</h2>
      <p>{description}</p>
    </section>
  );
}
