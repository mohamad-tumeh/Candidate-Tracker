export function build_pagination_meta(
  total: number,
  page: number,
  page_size: number
): {
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
} {
  return {
    total,
    page,
    page_size,
    total_pages: total === 0 ? 0 : Math.ceil(total / page_size)
  };
}
