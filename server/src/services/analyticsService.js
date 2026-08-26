const { getDbInstance } = require('../../db/database');

/**
 * Service to calculate aggregated video engagement analytics with pagination
 */
class AnalyticsService {
  constructor(db) {
    this.db = db || getDbInstance();
  }

  /**
   * Retrieves paginated list of videos aggregated with total views, clicks, and add_to_cart events.
   * Preserves videos with zero events via SQL LEFT JOIN and conditional aggregation.
   * 
   * @param {object} params - { page, limit, offset }
   * @returns {object} { data: [...], pagination: { page, limit, total, totalPages } }
   */
  getVideoAnalytics({ page = 1, limit = 10, offset = 0 } = {}) {
    // 1. Get total video count for pagination metadata
    const countStmt = this.db.prepare('SELECT COUNT(*) AS total FROM videos;');
    const countResult = countStmt.get();
    const total = countResult ? Number(countResult.total) : 0;

    // 2. Perform SQL aggregation with LEFT JOIN to include zero-engagement videos
    const analyticsStmt = this.db.prepare(`
      SELECT 
        v.id AS id,
        v.title AS title,
        v.video_url AS videoUrl,
        p.id AS productId,
        p.name AS productName,
        p.price AS productPrice,
        COALESCE(SUM(CASE WHEN e.event_type = 'view' THEN 1 ELSE 0 END), 0) AS views,
        COALESCE(SUM(CASE WHEN e.event_type = 'click' THEN 1 ELSE 0 END), 0) AS clicks,
        COALESCE(SUM(CASE WHEN e.event_type = 'add_to_cart' THEN 1 ELSE 0 END), 0) AS addToCart
      FROM videos v
      INNER JOIN products p ON v.product_id = p.id
      LEFT JOIN engagement_events e ON v.id = e.video_id
      GROUP BY v.id, v.title, v.video_url, p.id, p.name, p.price
      ORDER BY v.id ASC
      LIMIT ? OFFSET ?;
    `);

    const rows = analyticsStmt.all(limit, offset);

    // 3. Format response records
    const formattedData = rows.map(row => ({
      id: Number(row.id),
      title: row.title,
      videoUrl: row.videoUrl,
      productId: Number(row.productId),
      productName: row.productName,
      productPrice: Number(row.productPrice),
      views: Number(row.views),
      clicks: Number(row.clicks),
      addToCart: Number(row.addToCart)
    }));

    const totalPages = total > 0 ? Math.ceil(total / limit) : 0;

    return {
      data: formattedData,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages
      }
    };
  }
}

module.exports = new AnalyticsService();
module.exports.AnalyticsService = AnalyticsService;
