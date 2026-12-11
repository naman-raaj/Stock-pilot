import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatNumber } from '../../utils/formatters';

// Shows the page numbers around the current page: 1 ... 4 5 [6] 7 8 ... 20
function buildPageList(current, total) {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);

  const withGaps = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) withGaps.push('gap');
    withGaps.push(page);
  });
  return withGaps;
}

export default function Pagination({ page, totalPages, total, limit, onPageChange }) {
  if (!total) return null;

  const firstItem = (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);

  return (
    <div className="pagination-bar">
      <p className="pagination-summary">
        Showing <strong>{firstItem}-{lastItem}</strong> of <strong>{formatNumber(total)}</strong>
      </p>

      <nav className="pagination-controls" aria-label="Pagination">
        <button type="button" className="page-button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} aria-label="Previous page">
          <ChevronLeft size={16} />
        </button>

        {buildPageList(page, totalPages).map((item, index) =>
          item === 'gap' ? (
            <span key={`gap-${index}`} className="page-gap">…</span>
          ) : (
            <button
              key={item}
              type="button"
              className={`page-button ${item === page ? 'page-button-active' : ''}`}
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          )
        )}

        <button type="button" className="page-button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} aria-label="Next page">
          <ChevronRight size={16} />
        </button>
      </nav>
    </div>
  );
}
