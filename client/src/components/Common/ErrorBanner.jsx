import React from 'react';
import styles from './Common.module.css';

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className={styles.errorBanner} role="alert">
      <div className={styles.errorContent}>
        <span className={styles.errorIcon} aria-hidden="true">⚠️</span>
        <span>{message || 'Unable to load analytics data.'}</span>
      </div>
      {onRetry && (
        <button className={styles.retryBtn} onClick={onRetry} type="button">
          Retry
        </button>
      )}
    </div>
  );
}
