process.env.NODE_ENV = 'test';

const { describe, it, before } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');
const { getDbInstance } = require('../db/database');
const { seed } = require('../db/seed');

describe('POST /api/events - Engagement Events API', () => {
  let db;

  before(() => {
    // Re-seed database before running tests to ensure consistent state
    seed();
    db = getDbInstance();
  });



  describe('Successful Ingestions', () => {
    it('Test 1: should successfully ingest a valid "view" event and insert it into SQLite', async () => {
      const payload = {
        videoId: 1,
        eventType: 'view'
      };

      const response = await request(app)
        .post('/api/events')
        .send(payload)
        .expect('Content-Type', /json/)
        .expect(201);

      assert.strictEqual(response.body.message, 'Engagement event recorded successfully');
      assert.ok(response.body.data);
      assert.strictEqual(response.body.data.videoId, 1);
      assert.strictEqual(response.body.data.eventType, 'view');
      assert.ok(response.body.data.id);
      assert.ok(response.body.data.timestamp);

      // Database verification: Verify that the row actually exists in SQLite
      const row = db.prepare('SELECT * FROM engagement_events WHERE id = ?').get(response.body.data.id);
      assert.ok(row);
      assert.strictEqual(row.video_id, 1);
      assert.strictEqual(row.event_type, 'view');
      assert.ok(row.timestamp);
    });

    it('Test 2: should successfully ingest a valid "click" event', async () => {
      const payload = {
        videoId: 2,
        eventType: 'click'
      };

      const response = await request(app)
        .post('/api/events')
        .send(payload)
        .expect(201);

      assert.strictEqual(response.body.data.videoId, 2);
      assert.strictEqual(response.body.data.eventType, 'click');
    });

    it('Test 3: should successfully ingest a valid "add_to_cart" event', async () => {
      const payload = {
        videoId: 3,
        eventType: 'add_to_cart'
      };

      const response = await request(app)
        .post('/api/events')
        .send(payload)
        .expect(201);

      assert.strictEqual(response.body.data.videoId, 3);
      assert.strictEqual(response.body.data.eventType, 'add_to_cart');
    });
  });

  describe('Validation & Error Handling', () => {
    it('Test 4: should reject an invalid event type with 400 Bad Request', async () => {
      const initialCount = db.prepare('SELECT COUNT(*) as count FROM engagement_events').get().count;

      const response = await request(app)
        .post('/api/events')
        .send({
          videoId: 1,
          eventType: 'invalid_event'
        })
        .expect(400);

      assert.ok(response.body.error);
      assert.match(response.body.error.message, /Invalid "eventType"/);

      // Verify no row was inserted
      const finalCount = db.prepare('SELECT COUNT(*) as count FROM engagement_events').get().count;
      assert.strictEqual(finalCount, initialCount);
    });

    it('Test 5: should return 400 Bad Request when eventType is missing', async () => {
      const response = await request(app)
        .post('/api/events')
        .send({
          videoId: 1
        })
        .expect(400);

      assert.ok(response.body.error);
      assert.match(response.body.error.message, /eventType.*required/i);
    });

    it('Test 6: should return 400 Bad Request when videoId is missing', async () => {
      const response = await request(app)
        .post('/api/events')
        .send({
          eventType: 'view'
        })
        .expect(400);

      assert.ok(response.body.error);
      assert.match(response.body.error.message, /videoId.*required/i);
    });

    it('Test 7: should return 404 Not Found when referencing a nonexistent videoId', async () => {
      const response = await request(app)
        .post('/api/events')
        .send({
          videoId: 999999,
          eventType: 'view'
        })
        .expect(404);

      assert.ok(response.body.error);
      assert.match(response.body.error.message, /Video with ID 999999 not found/);
    });

    it('Test 8: should return 400 Bad Request when videoId is not a valid number', async () => {
      const response = await request(app)
        .post('/api/events')
        .send({
          videoId: 'abc',
          eventType: 'view'
        })
        .expect(400);

      assert.ok(response.body.error);
      assert.match(response.body.error.message, /must be a positive integer/);
    });

    it('Test 9: should return 400 Bad Request for an empty payload object', async () => {
      const response = await request(app)
        .post('/api/events')
        .send({})
        .expect(400);

      assert.ok(response.body.error);
    });
  });
});
