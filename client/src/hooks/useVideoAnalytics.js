import { useState, useEffect, useCallback } from 'react';
import { fetchVideoAnalytics, recordEngagementEvent } from '../api/analyticsApi';

const EVENT_TYPES = ['view', 'click', 'add_to_cart'];

/**
 * Custom hook to manage shoppable video analytics data fetching, pagination, and traffic simulation.
 * 
 * @param {number} initialPage - Starting page (default 1)
 * @param {number} initialLimit - Items per page (default 10)
 */
export function useVideoAnalytics(initialPage = 1, initialLimit = 10) {
  const [videos, setVideos] = useState([]);
  const [pagination, setPagination] = useState({
    page: initialPage,
    limit: initialLimit,
    total: 0,
    totalPages: 1
  });
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [simulationLoading, setSimulationLoading] = useState(false);
  const [simulationFeedback, setSimulationFeedback] = useState(null);

  /**
   * Fetches analytics from backend for the given page
   */
  const fetchPage = useCallback(async (pageToFetch, isBackground = false) => {
    if (!isBackground) {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await fetchVideoAnalytics(pageToFetch, initialLimit);
      setVideos(response.data || []);
      if (response.pagination) {
        setPagination(response.pagination);
      }
    } catch (err) {
      setError(err.message || 'Unable to load analytics. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [initialLimit]);

  // Load analytics when currentPage changes
  useEffect(() => {
    fetchPage(currentPage, false);
  }, [currentPage, fetchPage]);

  /**
   * Navigate to target page
   */
  const goToPage = useCallback((targetPage) => {
    if (targetPage >= 1 && targetPage <= pagination.totalPages && targetPage !== currentPage) {
      setCurrentPage(targetPage);
    }
  }, [currentPage, pagination.totalPages]);

  const refresh = useCallback(() => {
    return fetchPage(currentPage, false);
  }, [currentPage, fetchPage]);

  /**
   * Simulates engagement traffic by randomly selecting a video and event type,
   * posting to /api/events, and re-fetching the updated analytics table from the server.
   */
  const simulateTraffic = useCallback(async () => {
    if (videos.length === 0) {
      setSimulationFeedback({
        type: 'error',
        message: 'No active videos available to simulate traffic for.'
      });
      return;
    }

    setSimulationLoading(true);
    setSimulationFeedback(null);

    try {
      // 1. Randomly pick an existing video from the loaded set
      const randomVideo = videos[Math.floor(Math.random() * videos.length)];
      // 2. Randomly pick an event type
      const randomEventType = EVENT_TYPES[Math.floor(Math.random() * EVENT_TYPES.length)];

      // 3. Dispatch POST /api/events
      const result = await recordEngagementEvent({
        videoId: randomVideo.id,
        eventType: randomEventType
      });

      // 4. Refresh analytics data from database
      await fetchPage(currentPage, true);

      // 5. Provide informative feedback toast
      setSimulationFeedback({
        type: 'success',
        message: `Simulated 1 "${randomEventType}" on "${randomVideo.title}". Analytics refreshed!`,
        event: result.data
      });
    } catch (err) {
      setSimulationFeedback({
        type: 'error',
        message: err.message || 'Failed to simulate engagement traffic.'
      });
    } finally {
      setSimulationLoading(false);
    }
  }, [videos, currentPage, fetchPage]);

  const clearFeedback = useCallback(() => {
    setSimulationFeedback(null);
  }, []);

  return {
    videos,
    pagination,
    currentPage,
    loading,
    error,
    simulationLoading,
    simulationFeedback,
    goToPage,
    refresh,
    simulateTraffic,
    clearFeedback
  };
}
