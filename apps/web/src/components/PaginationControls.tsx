type PaginationControlsProps = {
  page: number;
  total_pages: number;
  is_fetching?: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export function PaginationControls({
  page,
  total_pages,
  is_fetching = false,
  onPrevious,
  onNext
}: PaginationControlsProps): JSX.Element {
  const visible_total_pages = Math.max(total_pages, 1);

  return (
    <div className="pagination">
      <button
        type="button"
        className="button button-secondary"
        onClick={onPrevious}
        disabled={page <= 1}
      >
        Previous
      </button>
      <div className="pagination-details">
        <p className="pagination-copy">
          Page {page} of {visible_total_pages}
        </p>
        {is_fetching ? (
          <p className="pagination-status" aria-live="polite">
            Updating...
          </p>
        ) : null}
      </div>
      <button
        type="button"
        className="button button-secondary"
        onClick={onNext}
        disabled={page >= visible_total_pages}
      >
        Next
      </button>
    </div>
  );
}
