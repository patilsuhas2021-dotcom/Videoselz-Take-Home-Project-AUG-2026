import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import App from '../App';

const mockVideoData = {
  data: [
    {
      id: 1,
      title: 'Unboxing ANC Headphones',
      videoUrl: 'https://example.com/video1.mp4',
      productId: 1,
      productName: 'Wireless Noise-Canceling Headphones',
      productPrice: 249.99,
      views: 100,
      clicks: 40,
      addToCart: 10
    },
    {
      id: 8,
      title: 'Teaser: Mechanical Keyboard Guide',
      videoUrl: 'https://example.com/video8.mp4',
      productId: 3,
      productName: 'Ergonomic Mechanical Keyboard',
      productPrice: 129.50,
      views: 0,
      clicks: 0,
      addToCart: 0
    }
  ],
  pagination: {
    page: 1,
    limit: 10,
    total: 2,
    totalPages: 1
  }
};

describe('Shoppable Video Analytics Dashboard - React App', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('Test 1 & 11: displays loading state and then renders the complete dashboard', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockVideoData
    });

    render(<App />);

    // Test 11: Loading state initially displayed
    expect(screen.getByText(/Fetching shoppable video analytics/i)).toBeInTheDocument();

    // Test 1: Header renders
    await waitFor(() => {
      expect(screen.getByText('Shoppable Video Analytics')).toBeInTheDocument();
    });

    expect(screen.getByText('Live Dashboard')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /simulate user traffic event/i })).toBeInTheDocument();
  });

  it('Test 2, 3, 4, 5, 6, 7: fetches analytics data and displays views, clicks, cart, and frontend conversion rate', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockVideoData
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Unboxing ANC Headphones')).toBeInTheDocument();
    });

    // Test 2: Product information displayed
    expect(screen.getByText('Wireless Noise-Canceling Headphones')).toBeInTheDocument();
    expect(screen.getByText('$249.99')).toBeInTheDocument();

    // Test 3, 4, 5: Views (100), Clicks (40), Add to Cart (10)
    expect(screen.getAllByText('100').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('40').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('10').length).toBeGreaterThanOrEqual(1);

    // Test 6: Conversion Rate calculated on frontend (10 / 100 * 100 = 10.0%)
    expect(screen.getAllByText('10.0%').length).toBeGreaterThanOrEqual(1);

    // Test 7: Video 8 with 0 views renders 0.0% conversion rate safely without NaN
    expect(screen.getByText('Teaser: Mechanical Keyboard Guide')).toBeInTheDocument();
    expect(screen.getByText('0.0%')).toBeInTheDocument();
  });

  it('Test 8 & 9: Simulate Traffic button sends POST /api/events and refreshes analytics', async () => {
    let callCount = 0;
    fetch.mockImplementation((url, options) => {
      if (options?.method === 'POST') {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            message: 'Engagement event recorded successfully',
            data: { id: 999, videoId: 1, eventType: 'view', timestamp: '2026-08-26 10:00:00' }
          })
        });
      }

      callCount++;
      if (callCount > 1) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            ...mockVideoData,
            data: [
              { ...mockVideoData.data[0], views: 101 },
              mockVideoData.data[1]
            ]
          })
        });
      }

      return Promise.resolve({
        ok: true,
        json: async () => mockVideoData
      });
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Unboxing ANC Headphones')).toBeInTheDocument();
    });

    const simulateBtn = screen.getByRole('button', { name: /simulate user traffic event/i });
    fireEvent.click(simulateBtn);

    // Test 8: Verify POST /api/events was called
    await waitFor(() => {
      const postCalls = fetch.mock.calls.filter(call => call[0].includes('/events') && call[1]?.method === 'POST');
      expect(postCalls.length).toBe(1);
      const postBody = JSON.parse(postCalls[0][1].body);
      expect([1, 8]).toContain(postBody.videoId);
      expect(['view', 'click', 'add_to_cart']).toContain(postBody.eventType);
    });

    // Test 9: Verify analytics refreshed with updated metrics
    await waitFor(() => {
      expect(screen.getAllByText('101').length).toBeGreaterThanOrEqual(1);
    });
  });

  it('Test 10: displays a user-friendly error message when analytics API fails', async () => {
    fetch.mockRejectedValueOnce(new Error('Network connection failed'));

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText(/Network connection failed/i)).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('Test 12: pagination controls trigger new page request to backend API', async () => {
    const multiPageData = {
      data: [mockVideoData.data[0]],
      pagination: {
        page: 1,
        limit: 1,
        total: 2,
        totalPages: 2
      }
    };

    const page2Data = {
      data: [mockVideoData.data[1]],
      pagination: {
        page: 2,
        limit: 1,
        total: 2,
        totalPages: 2
      }
    };

    fetch.mockImplementation((url) => {
      if (url.includes('page=2')) {
        return Promise.resolve({
          ok: true,
          json: async () => page2Data
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => multiPageData
      });
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Unboxing ANC Headphones')).toBeInTheDocument();
    });

    // Find and click page 2 button or next button
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Page 2' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Page 2' }));

    // Verify GET /api/analytics/videos?page=2 was requested and page 2 record rendered
    await waitFor(() => {
      expect(screen.getByText('Teaser: Mechanical Keyboard Guide')).toBeInTheDocument();
    });
  });
});
