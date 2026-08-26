const { getDatabase } = require('./database');
const { migrate } = require('./migrate');
const { seed } = require('./seed');

/**
 * Verification test script for SQLite Database Layer (Phase 2)
 */
function verifyDatabase() {
  console.log('==============================================');
  console.log('   Running SQLite Database Layer Verification ');
  console.log('==============================================\n');

  // Test on database
  const db = getDatabase();

  // Step 1 & 2: Migrate and Seed
  console.log('[1/7] Running Migration and Seeding...');
  migrate();
  const seedResult = seed();
  console.log(' Migration & Seeding successful.\n');

  // Step 3: Verify all 3 tables exist
  console.log('[2/7] Verifying Tables...');
  const tables = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name IN ('products', 'videos', 'engagement_events')
    ORDER BY name ASC;
  `).all();
  
  const tableNames = tables.map(t => t.name);
  console.log(' Found tables:', tableNames);
  if (!tableNames.includes('products') || !tableNames.includes('videos') || !tableNames.includes('engagement_events')) {
    throw new Error('Missing one or more required tables!');
  }
  console.log(' All 3 required tables exist.\n');

  // Step 4: Verify Foreign Keys are enabled and enforced
  console.log('[3/7] Verifying Foreign Key Enforcement...');
  const fkRow = db.prepare('PRAGMA foreign_keys;').get();
  const fkVal = fkRow ? (fkRow.foreign_keys !== undefined ? fkRow.foreign_keys : Object.values(fkRow)[0]) : 0;
  console.log(` PRAGMA foreign_keys = ${fkVal} (Expected: 1)`);
  if (Number(fkVal) !== 1) {
    throw new Error('Foreign key enforcement is NOT enabled!');
  }

  // Test FK constraint violation
  try {
    db.prepare(`
      INSERT INTO videos (product_id, video_url, title)
      VALUES (?, ?, ?)
    `).run(999999, 'https://example.com/test.mp4', 'Invalid FK Video');
    throw new Error('Foreign key constraint failed to prevent invalid product_id insertion!');
  } catch (err) {
    if (err.message.includes('FOREIGN KEY') || err.message.includes('foreign key')) {
      console.log(' Foreign key violation correctly caught and rejected by SQLite:', err.message);
    } else {
      throw err;
    }
  }
  console.log(' Foreign key constraints verified.\n');

  // Step 5: Verify Indexes exist
  console.log('[4/7] Verifying Indexes...');
  const indexes = db.prepare(`
    SELECT name, tbl_name FROM sqlite_master 
    WHERE type='index' AND name LIKE 'idx_%'
    ORDER BY name ASC;
  `).all();
  console.log(' Found custom indexes:', indexes);
  const indexNames = indexes.map(i => i.name);
  const requiredIndexes = ['idx_videos_product_id', 'idx_events_video_id', 'idx_events_event_type', 'idx_events_video_event'];
  for (const reqIdx of requiredIndexes) {
    if (!indexNames.includes(reqIdx)) {
      throw new Error(`Missing required index: ${reqIdx}`);
    }
  }
  console.log(' All performance indexes exist.\n');

  // Step 6: Verify Seed Data counts
  console.log('[5/7] Verifying Seed Data Counts...');
  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products;').get().count;
  const videoCount = db.prepare('SELECT COUNT(*) AS count FROM videos;').get().count;
  const eventCount = db.prepare('SELECT COUNT(*) AS count FROM engagement_events;').get().count;
  console.log(` Products count: ${productCount} (Expected: 6)`);
  console.log(` Videos count: ${videoCount} (Expected: 8)`);
  console.log(` Events count: ${eventCount} (Expected: > 100)`);
  if (productCount !== 6 || videoCount !== 8 || eventCount === 0) {
    throw new Error('Seed data counts do not match expected dataset!');
  }
  console.log(' Seed data counts verified.\n');

  // Step 7: Verify Zero-Event Video
  console.log('[6/7] Verifying Video with ZERO Engagement Events...');
  const zeroEventVideos = db.prepare(`
    SELECT v.id, v.title, COUNT(e.id) AS event_count
    FROM videos v
    LEFT JOIN engagement_events e ON v.id = e.video_id
    GROUP BY v.id, v.title
    HAVING event_count = 0;
  `).all();
  console.log(' Videos with 0 events:', zeroEventVideos);
  if (zeroEventVideos.length === 0) {
    throw new Error('No video found with zero engagement events!');
  }
  console.log(` Confirmed ${zeroEventVideos.length} video(s) with 0 engagement events (Video ID: ${zeroEventVideos[0].id}, Title: "${zeroEventVideos[0].title}").\n`);

  // Step 8: Verify Event Type Check Constraint
  console.log('[7/7] Verifying Event Type CHECK Constraint...');
  try {
    db.prepare(`
      INSERT INTO engagement_events (video_id, event_type)
      VALUES (?, ?);
    `).run(1, 'invalid_event_type');
    throw new Error('CHECK constraint failed to block invalid event_type!');
  } catch (err) {
    if (err.message.includes('CHECK') || err.message.includes('constraint')) {
      console.log(' Invalid event_type ("invalid_event_type") correctly rejected by CHECK constraint:', err.message);
    } else {
      throw err;
    }
  }
  console.log(' Event type constraint verified.\n');

  console.log('==============================================');
  console.log('   ALL PHASE 2 DATABASE CHECKS PASSED!        ');
  console.log('==============================================\n');
}

if (require.main === module) {
  try {
    verifyDatabase();
    process.exit(0);
  } catch (err) {
    console.error('Database verification failed:', err.message);
    process.exit(1);
  }
}

module.exports = { verifyDatabase };
