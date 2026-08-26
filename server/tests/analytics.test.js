process.env.NODE_ENV = 'test';

const { describe, it, before } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');
const { seed } = require('../db/seed');

describe('GET /api/analytics/videos - Analytics Aggregation API', () => {
  before(() => {
    // Reset and seed database with pristine dataset
    seed();
  });


  describe('Successful Aggregations and Metadata', () => {
    it('Test 1: should return HTTP 200 with valid data array and pagination metadata', async () => {
      const response = await request(app)
        .get('/api/analytics/videos')
        .expect('Content-Type', /json/)
        .expect(200);

      assert.ok(Array.isArray(response.body.data));
      assert.strictEqual(response.body.data.length, 8);
      assert.ok(response.body.pagination);
      assert.strictEqual(response.body.pagination.page, 1);
      assert.strictEqual(response.body.pagination.limit, 10);
      assert.strictEqual(response.body.pagination.total, 8);
      assert.strictEqual(response.body.pagination.totalPages, 1);
    });

    it('Test 2: should accurately aggregate views from seeded data', async () => {
      const response = await request(app)
        .get('/api/analytics/videos')
        .expect(200);

      const video1 = response.body.data.find(v => v.id === 1);
      assert.ok(video1);
      assert.strictEqual(video1.views, 42);
    });

    it('Test 3: should accurately aggregate clicks from seeded data', async () => {
      const response = await request(app)
        .get('/api/analytics/videos')
        .expect(200);

      const video1 = response.body.data.find(v => v.id === 1);
      assert.ok(video1);
      assert.strictEqual(video1.clicks, 18);
    });

    it('Test 4: should accurately aggregate add_to_cart conversions from seeded data', async () => {
      const response = await request(app)
        .get('/api/analytics/videos')
        .expect(200);

      const video1 = response.body.data.find(v => v.id === 1);
      assert.ok(video1);
      assert.strictEqual(video1.addToCart, 7);
    });

    it('Test 5: [CRITICAL] should preserve Video ID 8 with 0 views, 0 clicks, and 0 add_to_cart via LEFT JOIN', async () => {
      const response = await request(app)
        .get('/api/analytics/videos')
        .expect(200);

      const video8 = response.body.data.find(v => v.id === 8);
      assert.ok(video8, 'Video ID 8 must be present in response');
      assert.strictEqual(video8.id, 8);
      assert.strictEqual(video8.title, 'Teaser: Upcoming Mechanical Keyboard Modding Guide');
      assert.strictEqual(video8.productName, 'Ergonomic Mechanical Keyboard');
      assert.strictEqual(video8.views, 0);
      assert.strictEqual(video8.clicks, 0);
      assert.strictEqual(video8.addToCart, 0);
      // Ensure no NULL or undefined values
      assert.strictEqual(typeof video8.views, 'number');
      assert.strictEqual(typeof video8.clicks, 'number');
      assert.strictEqual(typeof video8.addToCart, 'number');
    });
  });

  describe('Pagination Functionality', () => {
    it('Test 6: should support basic pagination limit (?page=1&limit=3)', async () => {
      const response = await request(app)
        .get('/api/analytics/videos?page=1&limit=3')
        .expect(200);

      assert.strictEqual(response.body.data.length, 3);
      assert.strictEqual(response.body.pagination.page, 1);
      assert.strictEqual(response.body.pagination.limit, 3);
      assert.strictEqual(response.body.pagination.total, 8);
      assert.strictEqual(response.body.pagination.totalPages, 3);

      const ids = response.body.data.map(v => v.id);
      assert.deepStrictEqual(ids, [1, 2, 3]);
    });

    it('Test 7: should return correct records for page 2 (?page=2&limit=3)', async () => {
      const response = await request(app)
        .get('/api/analytics/videos?page=2&limit=3')
        .expect(200);

      assert.strictEqual(response.body.data.length, 3);
      assert.strictEqual(response.body.pagination.page, 2);
      assert.strictEqual(response.body.pagination.limit, 3);

      const ids = response.body.data.map(v => v.id);
      assert.deepStrictEqual(ids, [4, 5, 6]);
    });

    it('Test 7b: should return remaining records on page 3 (?page=3&limit=3)', async () => {
      const response = await request(app)
        .get('/api/analytics/videos?page=3&limit=3')
        .expect(200);

      assert.strictEqual(response.body.data.length, 2);
      assert.strictEqual(response.body.pagination.page, 3);

      const ids = response.body.data.map(v => v.id);
      assert.deepStrictEqual(ids, [7, 8]);
    });
  });

  describe('Query Validation & Error Handling', () => {
    it('Test 8: should return 400 Bad Request for invalid non-numeric page (?page=abc&limit=10)', async () => {
      const response = await request(app)
        .get('/api/analytics/videos?page=abc&limit=10')
        .expect(400);

      assert.ok(response.body.error);
      assert.match(response.body.error.message, /page.*positive integer/i);
    });

    it('Test 9: should return 400 Bad Request for invalid non-numeric limit (?page=1&limit=abc)', async () => {
      const response = await request(app)
        .get('/api/analytics/videos?page=1&limit=abc')
        .expect(400);

      assert.ok(response.body.error);
      assert.match(response.body.error.message, /limit.*positive integer/i);
    });

    it('Test 10: should return 400 Bad Request for negative page (?page=-1&limit=10)', async () => {
      const response = await request(app)
        .get('/api/analytics/videos?page=-1&limit=10')
        .expect(400);

      assert.ok(response.body.error);
      assert.match(response.body.error.message, /page.*positive integer/i);
    });

    it('Test 11: should return 400 Bad Request for excessive limit (?page=1&limit=10000)', async () => {
      const response = await request(app)
        .get('/api/analytics/videos?page=1&limit=10000')
        .expect(400);

      assert.ok(response.body.error);
      assert.match(response.body.error.message, /between 1 and 100/i);
    });

    it('Test 12: should return 400 Bad Request for zero page (?page=0&limit=10)', async () => {
      const response = await request(app)
        .get('/api/analytics/videos?page=0&limit=10')
        .expect(400);

      assert.ok(response.body.error);
      assert.match(response.body.error.message, /page.*positive integer/i);
    });
  });
});
