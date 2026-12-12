interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  loading?: boolean;
  label?: string;
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  loading = false,
  label = "items",
}: PaginationProps) {
  const pages = Math.max(1, totalPages);
  const currentPage = Math.min(Math.max(1, page), pages);

  const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;

  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4">
      <div className="d-flex flex-wrap align-items-center gap-3">
        <span className="small text-secondary">
          {start}–{end} of {totalItems} {label}
        </span>
      </div>

      <div className="d-flex align-items-center gap-3">
        {onPageSizeChange && (
          <select
            aria-label="Items per page"
            className="form-select form-select-sm w-auto"
            value={pageSize}
            disabled={loading}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {Array.from(new Set([10, 20, 50, 100, pageSize]))
              .sort((a, b) => a - b)
              .map((n) => (
                <option key={n} value={n}>
                  {n} / page
                </option>
              ))}
          </select>
        )}
        <span className="small text-secondary">
          Page {currentPage} of {pages}
        </span>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-dark btn-sm rounded-0"
            disabled={loading || currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label="Previous page"
          >
            <i className="bi bi-chevron-left" />
          </button>

          <button
            type="button"
            className="btn btn-outline-dark btn-sm rounded-0"
            disabled={loading || currentPage >= pages}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label="Next page"
          >
            <i className="bi bi-chevron-right" />
          </button>
        </div>
      </div>
    </div>
  );
}
