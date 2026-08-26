import React, { useMemo } from 'react';
import styles from './SummaryCards.module.css';
import { calculateSummaryTotals, formatPercentage } from '../../utils/analytics';

export function SummaryCards({ videos = [], totalVideosCount }) {
  const totals = useMemo(() => {
    return calculateSummaryTotals(videos);
  }, [videos]);

  const displayedTotalVideos = totalVideosCount !== undefined ? totalVideosCount : totals.totalVideos;

  const cards = [
    {
      label: 'Total Videos',
      value: displayedTotalVideos.toLocaleString(),
      subtext: 'Catalog videos',
      icon: '📹',
      accentClass: ''
    },
    {
      label: 'Total Views',
      value: totals.totalViews.toLocaleString(),
      subtext: 'Video impressions',
      icon: '👁️',
      accentClass: styles.viewsAccent
    },
    {
      label: 'Total Clicks',
      value: totals.totalClicks.toLocaleString(),
      subtext: 'Interaction events',
      icon: '👆',
      accentClass: styles.clicksAccent
    },
    {
      label: 'Add to Cart',
      value: totals.totalAddToCart.toLocaleString(),
      subtext: 'Shoppable conversions',
      icon: '🛒',
      accentClass: styles.cartAccent
    },
    {
      label: 'Avg Conversion',
      value: formatPercentage(totals.overallConversionRate),
      subtext: 'Cart / Views ratio',
      icon: '📈',
      accentClass: styles.rateAccent
    }
  ];

  return (
    <section className={styles.grid} aria-label="Key Performance Indicators">
      {cards.map((card) => (
        <div key={card.label} className={`${styles.card} ${card.accentClass}`}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>{card.label}</span>
            <span className={styles.cardIcon} aria-hidden="true">{card.icon}</span>
          </div>
          <div className={styles.cardValue}>{card.value}</div>
          <div className={styles.cardSubtext}>{card.subtext}</div>
        </div>
      ))}
    </section>
  );
}
