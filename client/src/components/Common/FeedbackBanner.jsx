import React from 'react';
import styles from './Common.module.css';

export function FeedbackBanner({ feedback, onClose }) {
  if (!feedback) return null;

  const isSuccess = feedback.type === 'success';
  const bannerClass = `${styles.feedbackBanner} ${isSuccess ? styles.feedbackSuccess : styles.feedbackError}`;

  return (
    <div className={bannerClass} role="status">
      <div className={styles.feedbackContent}>
        <span aria-hidden="true">{isSuccess ? '✨' : '❌'}</span>
        <span>{feedback.message}</span>
      </div>
      {onClose && (
        <button 
          className={styles.closeBtn} 
          onClick={onClose} 
          aria-label="Close notification"
          type="button"
        >
          ✕
        </button>
      )}
    </div>
  );
}
