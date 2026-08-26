import React from 'react';
import styles from './App.module.css';
import { useVideoAnalytics } from './hooks/useVideoAnalytics';
import { DashboardHeader } from './components/DashboardHeader/DashboardHeader';
import { SummaryCards } from './components/SummaryCards/SummaryCards';
import { AnalyticsTable } from './components/AnalyticsTable/AnalyticsTable';
import { Pagination } from './components/Pagination/Pagination';
import { LoadingSpinner } from './components/Common/LoadingSpinner';
import { ErrorBanner } from './components/Common/ErrorBanner';
import { EmptyState } from './components/Common/EmptyState';
import { FeedbackBanner } from './components/Common/FeedbackBanner';

export function App() {
  const {
    videos,
    pagination,
    loading,
    error,
    simulationLoading,
    simulationFeedback,
    goToPage,
    refresh,
    simulateTraffic,
    clearFeedback
  } = useVideoAnalytics(1, 10);

  return (
    <div className={styles.appContainer}>
      <main className={styles.mainContent}>
        {/* Dashboard Header with Brand & Simulate Traffic Action */}
        <DashboardHeader
          onSimulateTraffic={simulateTraffic}
          isSimulating={simulationLoading}
        />

        {/* Action / Traffic Simulation Feedback Toast */}
        <FeedbackBanner
          feedback={simulationFeedback}
          onClose={clearFeedback}
        />

        {/* Global Error Banner */}
        {error && (
          <ErrorBanner
            message={error}
            onRetry={refresh}
          />
        )}

        {/* Loading Spinner for Initial Fetch */}
        {loading && videos.length === 0 ? (
          <LoadingSpinner message="Fetching shoppable video analytics from server..." />
        ) : error && videos.length === 0 ? (
          /* Error State when no data is available */
          <EmptyState
            title="Failed to Load Dashboard"
            message="We were unable to reach the analytics service. Please verify the backend server is running."
          />
        ) : videos.length === 0 ? (
          /* Empty State when backend returns 0 records */
          <EmptyState
            title="No Video Analytics Found"
            message="No shoppable video engagement data is currently available in the database."
          />
        ) : (
          /* Main Analytics Content */
          <>
            {/* Dynamic Summary Cards computed on Frontend */}
            <SummaryCards
              videos={videos}
              totalVideosCount={pagination.total}
            />

            {/* Analytics Performance Data Table */}
            <AnalyticsTable videos={videos} />

            {/* Backend-linked Pagination Controls */}
            <Pagination
              pagination={pagination}
              onPageChange={goToPage}
              isLoading={loading}
            />
          </>
        )}
      </main>

      {/* Semantic Footer */}
      <footer className={styles.footer}>
        <div>Videoselz Shoppable Video Analytics Dashboard &copy; 2026</div>
        <div className={styles.footerBadge}>
          <span>● REST API Connected</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
