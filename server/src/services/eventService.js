const { getDbInstance } = require('../../db/database');
const { AppError } = require('../middleware/errorHandler');

/**
 * Service to handle engagement event ingestion and validation against database
 */
class EventService {
  constructor(db) {
    this.db = db || getDbInstance();
  }

  /**
   * Checks if a video exists by ID
   * @param {number} videoId 
   * @returns {object|null}
   */
  findVideoById(videoId) {
    const stmt = this.db.prepare('SELECT id, title, product_id FROM videos WHERE id = ?;');
    return stmt.get(videoId);
  }

  /**
   * Ingests a new engagement event after verifying video existence
   * @param {object} eventData - { videoId, eventType }
   * @returns {object} Created event record
   */
  createEvent({ videoId, eventType }) {
    // 1. Verify that referenced video exists
    const video = this.findVideoById(videoId);
    if (!video) {
      throw new AppError(`Video with ID ${videoId} not found.`, 404);
    }

    // 2. Insert the engagement event with current timestamp
    const insertStmt = this.db.prepare(`
      INSERT INTO engagement_events (video_id, event_type, timestamp)
      VALUES (?, ?, datetime('now'));
    `);

    const runResult = insertStmt.run(videoId, eventType);
    const newEventId = runResult.lastInsertRowid;

    // 3. Fetch and return the newly inserted event
    const fetchStmt = this.db.prepare(`
      SELECT 
        id, 
        video_id AS videoId, 
        event_type AS eventType, 
        timestamp 
      FROM engagement_events 
      WHERE id = ?;
    `);

    const createdEvent = fetchStmt.get(newEventId);
    return createdEvent;
  }
}

module.exports = new EventService();
module.exports.EventService = EventService;
