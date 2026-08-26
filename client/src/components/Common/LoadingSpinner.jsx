import React from 'react';
import styles from './Common.module.css';

export function LoadingSpinner({ message = 'Loading analytics data...' }) {
  return (
    <div className={styles.spinnerContainer} role="status" aria-live="polite">
      <div className={styles.spinner} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
