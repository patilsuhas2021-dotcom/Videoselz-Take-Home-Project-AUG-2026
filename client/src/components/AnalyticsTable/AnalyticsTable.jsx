import React from 'react';
import styles from './AnalyticsTable.module.css';
import { calculateConversionRate, formatPercentage, formatCurrency } from '../../utils/analytics';

export function AnalyticsTable({ videos = [] }) {
  return (
    <div className={styles.tableWrapper}>
      <div className={styles.tableContainer}>
        <table className={styles.table} aria-label="Shoppable Video Performance Table">
          <thead>
            <tr>
              <th scope="col" className={styles.th}>Video</th>
              <th scope="col" className={styles.th}>Linked Product</th>
              <th scope="col" className={`${styles.th} ${styles.thRight}`}>Views</th>
              <th scope="col" className={`${styles.th} ${styles.thRight}`}>Clicks</th>
              <th scope="col" className={`${styles.th} ${styles.thRight}`}>Add to Cart</th>
              <th scope="col" className={`${styles.th} ${styles.thRight}`}>Conversion Rate</th>
            </tr>
          </thead>
          <tbody>
            {videos.map((video) => {
              // Explicit Frontend Conversion Rate Calculation: (addToCart / views) * 100
              const conversionRate = calculateConversionRate(video.addToCart, video.views);
              const formattedRate = formatPercentage(conversionRate);

              let badgeClass = styles.conversionZero;
              if (conversionRate >= 15) {
                badgeClass = styles.conversionHigh;
              } else if (conversionRate > 0) {
                badgeClass = styles.conversionMid;
              }

              return (
                <tr key={video.id} className={styles.row}>
                  {/* Video Column */}
                  <td className={styles.td}>
                    <div className={styles.videoCell}>
                      <div className={styles.videoIcon} aria-hidden="true">
                        🎬
                      </div>
                      <div className={styles.videoDetails}>
                        <span className={styles.videoTitle}>{video.title}</span>
                        {video.videoUrl && (
                          <a
                            href={video.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.videoLink}
                            aria-label={`View video stream for ${video.title}`}
                          >
                            <span>Watch preview</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Product Column */}
                  <td className={styles.td}>
                    <div className={styles.productCell}>
                      <span className={styles.productName}>{video.productName || 'Unassigned'}</span>
                      {video.productPrice !== undefined && (
                        <span className={styles.productPrice}>
                          {formatCurrency(video.productPrice)}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Views */}
                  <td className={`${styles.td} ${styles.tdRight}`}>
                    <span className={styles.metricValue}>{Number(video.views).toLocaleString()}</span>
                  </td>

                  {/* Clicks */}
                  <td className={`${styles.td} ${styles.tdRight}`}>
                    <span className={styles.metricValue}>{Number(video.clicks).toLocaleString()}</span>
                  </td>

                  {/* Add to Cart */}
                  <td className={`${styles.td} ${styles.tdRight}`}>
                    <span className={styles.metricValue}>{Number(video.addToCart).toLocaleString()}</span>
                  </td>

                  {/* Conversion Rate (Calculated on Frontend) */}
                  <td className={`${styles.td} ${styles.tdRight}`}>
                    <span className={`${styles.conversionBadge} ${badgeClass}`}>
                      {formattedRate}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
