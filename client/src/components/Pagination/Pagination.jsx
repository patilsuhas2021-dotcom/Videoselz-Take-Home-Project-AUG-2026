import React from 'react';
import styles from './Pagination.module.css';

export function Pagination({ pagination, onPageChange, isLoading }) {
  const { page, totalPages, total } = pagination || {};

  if (!totalPages || totalPages <= 1) {
    return (
      <div className={styles.paginationWrapper}>
        <div className={styles.pageInfo}>
          Showing all <span className={styles.highlight}>{total || 0}</span> videos
        </div>
      </div>
    );
  }

  const isFirstPage = page <= 1;
  const isLastPage = page >= totalPages;

  // Generate page numbers array [1, 2, ..., totalPages]
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className={styles.paginationWrapper} aria-label="Table pagination navigation">
      <div className={styles.pageInfo}>
        Showing page <span className={styles.highlight}>{page}</span> of{' '}
        <span className={styles.highlight}>{totalPages}</span> ({total} Total Videos)
      </div>

      <div className={styles.controls}>
        <button
          className={styles.navBtn}
          onClick={() => onPageChange(page - 1)}
          disabled={isFirstPage || isLoading}
          type="button"
          aria-label="Go to previous page"
        >
          <span aria-hidden="true">←</span>
          <span>Previous</span>
        </button>

        <div className={styles.pageNumbers}>
          {pageNumbers.map((num) => {
            const isActive = num === page;
            return (
              <button
                key={num}
                className={`${styles.pageBtn} ${isActive ? styles.activePage : ''}`}
                onClick={() => onPageChange(num)}
                disabled={isActive || isLoading}
                type="button"
                aria-label={`Page ${num}`}
                aria-current={isActive ? 'page' : undefined}
              >
                {num}
              </button>
            );
          })}
        </div>

        <button
          className={styles.navBtn}
          onClick={() => onPageChange(page + 1)}
          disabled={isLastPage || isLoading}
          type="button"
          aria-label="Go to next page"
        >
          <span>Next</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </nav>
  );
}
