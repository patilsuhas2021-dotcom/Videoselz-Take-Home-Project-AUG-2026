import React from 'react';
import styles from './DashboardHeader.module.css';

export function DashboardHeader({ onSimulateTraffic, isSimulating }) {
  return (
    <header className={styles.header}>
      <div className={styles.brandWrapper}>
        <div className={styles.logoIcon} aria-hidden="true">
          ▶
        </div>
        <div className={styles.titleArea}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>Shoppable Video Analytics</h1>
            <span className={styles.badge}>Live Dashboard</span>
          </div>
          <p className={styles.description}>
            Track engagement funnels, viewer interactions, and add-to-cart conversion rates across storefront shoppable videos.
          </p>
        </div>
      </div>

      <div className={styles.actions}>
        <button
          className={styles.simulateBtn}
          onClick={onSimulateTraffic}
          disabled={isSimulating}
          type="button"
          aria-label="Simulate user traffic event"
        >
          {isSimulating ? (
            <>
              <span className={styles.btnSpinner} aria-hidden="true" />
              <span>Simulating Event...</span>
            </>
          ) : (
            <>
              <span aria-hidden="true">⚡</span>
              <span>Simulate Traffic</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
