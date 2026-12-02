import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';

export default function PaginationBar({
  currentPage,
  totalResults,
  pageSize = 10,
  onPageChange,
  disabled = false,
}) {
  const totalPages = Math.max(1, Math.ceil(totalResults / pageSize));
  if (totalResults <= 0 || totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalResults);

  // Build visible page window around currentPage
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <nav className="pagination-bar" aria-label="Search results pagination">
      <div className="pagination-summary">
        Showing <span className="mono">{startItem}</span>–
        <span className="mono">{endItem}</span> of{' '}
        <span className="mono">{totalResults}</span> titles (Page{' '}
        <span className="mono">{currentPage}</span> of{' '}
        <span className="mono">{totalPages}</span>)
      </div>

      <div className="pagination-controls">
        <button
          type="button"
          className="page-btn icon-only"
          disabled={disabled || currentPage === 1}
          onClick={() => onPageChange(1)}
          aria-label="First page"
          title="First page"
        >
          <ChevronsLeft size={16} />
        </button>

        <button
          type="button"
          className="page-btn"
          disabled={disabled || currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
          <span>Prev</span>
        </button>

        <div className="page-numbers">
          {pageNumbers[0] > 1 && (
            <>
              <button
                type="button"
                className="page-num-btn"
                onClick={() => onPageChange(1)}
                disabled={disabled}
              >
                1
              </button>
              {pageNumbers[0] > 2 && <span className="page-ellipsis">…</span>}
            </>
          )}

          {pageNumbers.map((num) => (
            <button
              key={num}
              type="button"
              className={`page-num-btn ${num === currentPage ? 'active' : ''}`}
              onClick={() => onPageChange(num)}
              disabled={disabled}
              aria-current={num === currentPage ? 'page' : undefined}
            >
              {num}
            </button>
          ))}

          {pageNumbers[pageNumbers.length - 1] < totalPages && (
            <>
              {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                <span className="page-ellipsis">…</span>
              )}
              <button
                type="button"
                className="page-num-btn"
                onClick={() => onPageChange(totalPages)}
                disabled={disabled}
              >
                {totalPages}
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          className="page-btn"
          disabled={disabled || currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
        >
          <span>Next</span>
          <ChevronRight size={16} />
        </button>

        <button
          type="button"
          className="page-btn icon-only"
          disabled={disabled || currentPage === totalPages}
          onClick={() => onPageChange(totalPages)}
          aria-label="Last page"
          title="Last page"
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </nav>
  );
}
