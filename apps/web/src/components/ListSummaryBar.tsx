type ListSummaryBarProps = {
  total: number;
  page: number;
  page_size: number;
  visible_count: number;
  item_label: string;
  active_filters?: string[];
  is_fetching?: boolean;
  onReset?: () => void;
};

export function ListSummaryBar({
  total,
  page,
  page_size,
  visible_count,
  item_label,
  active_filters = [],
  is_fetching = false,
  onReset
}: ListSummaryBarProps): JSX.Element {
  const range_start = total === 0 ? 0 : (page - 1) * page_size + 1;
  const range_end = total === 0 ? 0 : range_start + Math.max(visible_count - 1, 0);
  const has_active_filters = active_filters.length > 0;

  return (
    <section className="list-summary" aria-live="polite">
      <div className="summary-copy">
        <strong>
          Showing {range_start}-{range_end}
        </strong>
        <span>
          of {total} {item_label}
        </span>
      </div>
      <div className="summary-meta">
        {is_fetching ? <span className="summary-refresh">Refreshing results...</span> : null}
        {active_filters.map((filter) => (
          <span key={filter} className="filter-chip">
            {filter}
          </span>
        ))}
        {has_active_filters && onReset ? (
          <button
            type="button"
            className="button button-secondary button-small"
            onClick={onReset}
          >
            Clear filters
          </button>
        ) : null}
      </div>
    </section>
  );
}
