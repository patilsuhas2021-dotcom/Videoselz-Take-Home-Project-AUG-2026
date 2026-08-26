/**
 * Centralized API client for Videoselz Shoppable Video Analytics
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Fetches paginated video analytics from the backend
 * @param {number} page - Page number (1-indexed)
 * @param {number} limit - Items per page
 * @returns {Promise<{ data: Array, pagination: Object }>}
 */
export async function fetchVideoAnalytics(page = 1, limit = 10) {
  const url = `${API_BASE_URL}/analytics/videos?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/json'
    }
  });

  if (!response.ok) {
    let errorMessage = `Failed to fetch analytics (Status ${response.status})`;
    try {
      const errorBody = await response.json();
      if (errorBody?.error?.message) {
        errorMessage = errorBody.error.message;
      }
    } catch {
      // Use fallback status message if body is not JSON
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * Ingests an engagement event to simulate merchant storefront traffic
 * @param {object} params - { videoId: number, eventType: string }
 * @returns {Promise<object>} Created event record
 */
export async function recordEngagementEvent({ videoId, eventType }) {
  const url = `${API_BASE_URL}/events`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({ videoId, eventType })
  });

  if (!response.ok) {
    let errorMessage = `Failed to record engagement event (Status ${response.status})`;
    try {
      const errorBody = await response.json();
      if (errorBody?.error?.message) {
        errorMessage = errorBody.error.message;
      }
    } catch {
      // Use fallback message
    }
    throw new Error(errorMessage);
  }

  return response.json();
}
