import React from 'react';
import styles from './Common.module.css';

export function EmptyState({ 
  title = 'No video analytics available', 
  message = 'There are no active shoppable videos currently tracked in the database.' 
}) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.emptyIcon} aria-hidden="true">🎬</div>
      <h3 className={styles.emptyTitle}>{title}</h3>
      <p className={styles.emptyText}>{message}</p>
    </div>
  );
}
