const { getDatabase } = require('./database');
const { migrate } = require('./migrate');

/**
 * Seeds the SQLite database with realistic e-commerce products, shoppable videos, and engagement events.
 * Includes diverse conversion funnel distributions and guaranteed zero-engagement videos.
 * @param {string} [dbPath] - Optional custom DB path
 */
function seed(dbPath) {
  // Ensure schema is in place
  migrate(dbPath);
  const db = getDatabase(dbPath);

  try {
    db.exec('BEGIN TRANSACTION;');

    // Clean existing tables (in correct order to respect FKs)
    db.exec('DELETE FROM engagement_events;');
    db.exec('DELETE FROM videos;');
    db.exec('DELETE FROM products;');

    // Reset sqlite_sequence for consistent IDs across seeds if sequence table exists
    try {
      db.exec("DELETE FROM sqlite_sequence WHERE name IN ('products', 'videos', 'engagement_events');");
    } catch (e) {
      // sqlite_sequence might not exist if tables haven't used autoincrement yet
    }

    // 1. Insert Products
    const insertProduct = db.prepare(`
      INSERT INTO products (id, name, price, created_at)
      VALUES (?, ?, ?, datetime('now', ?));
    `);

    const products = [
      { id: 1, name: 'Wireless Noise-Canceling Headphones', price: 249.99, timeOffset: '-10 days' },
      { id: 2, name: 'Minimalist Leather Watch', price: 179.00, timeOffset: '-9 days' },
      { id: 3, name: 'Ergonomic Mechanical Keyboard', price: 129.50, timeOffset: '-8 days' },
      { id: 4, name: 'Ceramic Pour-Over Coffee Dripper', price: 34.00, timeOffset: '-7 days' },
      { id: 5, name: 'Ultra-Lightweight Running Shoes', price: 115.00, timeOffset: '-6 days' },
      { id: 6, name: 'Smart LED Ambient Desk Lamp', price: 49.99, timeOffset: '-5 days' }
    ];

    for (const p of products) {
      insertProduct.run(p.id, p.name, p.price, p.timeOffset);
    }

    // 2. Insert Videos
    const insertVideo = db.prepare(`
      INSERT INTO videos (id, product_id, video_url, title, created_at)
      VALUES (?, ?, ?, ?, datetime('now', ?));
    `);

    const videos = [
      {
        id: 1,
        productId: 1,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        title: 'Unboxing & Sound Test: Next-Gen ANC Headphones',
        timeOffset: '-5 days'
      },
      {
        id: 2,
        productId: 2,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        title: 'Daily Commute Review: Leather Minimalist Watch',
        timeOffset: '-4 days'
      },
      {
        id: 3,
        productId: 3,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        title: 'ASMR Typing Experience: Mechanical Keyboard with Custom Switches',
        timeOffset: '-4 days'
      },
      {
        id: 4,
        productId: 4,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        title: 'The Perfect Morning Brew with Ceramic Dripper',
        timeOffset: '-3 days'
      },
      {
        id: 5,
        productId: 5,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        title: '10-Mile Road Test: Ultra-Lightweight Running Shoes',
        timeOffset: '-2 days'
      },
      {
        id: 6,
        productId: 6,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
        title: 'Desk Setup Glow Up: Smart LED Lamp Integration',
        timeOffset: '-2 days'
      },
      {
        id: 7,
        productId: 1,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
        title: 'Studio Quality Mic vs Headphone Built-in Mic',
        timeOffset: '-1 days'
      },
      {
        id: 8,
        productId: 3,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
        title: 'Teaser: Upcoming Mechanical Keyboard Modding Guide',
        timeOffset: '-1 hours'
      }
    ];

    for (const v of videos) {
      insertVideo.run(v.id, v.productId, v.videoUrl, v.title, v.timeOffset);
    }

    // 3. Insert Engagement Events
    const insertEvent = db.prepare(`
      INSERT INTO engagement_events (video_id, event_type, timestamp)
      VALUES (?, ?, datetime('now', ?));
    `);

    // Event distributions for each video:
    // Video 1: High engagement (42 views, 18 clicks, 7 add_to_cart)
    // Video 2: Moderate engagement (25 views, 8 clicks, 2 add_to_cart)
    // Video 3: Viral video (65 views, 15 clicks, 4 add_to_cart)
    // Video 4: High conversion (20 views, 10 clicks, 6 add_to_cart)
    // Video 5: Low engagement (12 views, 3 clicks, 1 add_to_cart)
    // Video 6: Clicks only, no conversion (15 views, 4 clicks, 0 add_to_cart)
    // Video 7: Micro video (5 views, 1 click, 1 add_to_cart)
    // Video 8: EXACTLY ZERO engagement events (0 views, 0 clicks, 0 add_to_cart)

    const eventDistributions = [
      { videoId: 1, views: 42, clicks: 18, addToCarts: 7 },
      { videoId: 2, views: 25, clicks: 8, addToCarts: 2 },
      { videoId: 3, views: 65, clicks: 15, addToCarts: 4 },
      { videoId: 4, views: 20, clicks: 10, addToCarts: 6 },
      { videoId: 5, views: 12, clicks: 3, addToCarts: 1 },
      { videoId: 6, views: 15, clicks: 4, addToCarts: 0 },
      { videoId: 7, views: 5, clicks: 1, addToCarts: 1 },
      { videoId: 8, views: 0, clicks: 0, addToCarts: 0 } // Guaranteed Zero Events
    ];

    let totalEvents = 0;

    for (const dist of eventDistributions) {
      // Insert views
      for (let i = 0; i < dist.views; i++) {
        const offset = `-${Math.floor(Math.random() * 72) + 1} hours`;
        insertEvent.run(dist.videoId, 'view', offset);
        totalEvents++;
      }
      // Insert clicks
      for (let i = 0; i < dist.clicks; i++) {
        const offset = `-${Math.floor(Math.random() * 48) + 1} hours`;
        insertEvent.run(dist.videoId, 'click', offset);
        totalEvents++;
      }
      // Insert add_to_cart
      for (let i = 0; i < dist.addToCarts; i++) {
        const offset = `-${Math.floor(Math.random() * 24) + 1} hours`;
        insertEvent.run(dist.videoId, 'add_to_cart', offset);
        totalEvents++;
      }
    }

    db.exec('COMMIT;');

    console.log(`Database seeded successfully:`);
    console.log(`- Products inserted: ${products.length}`);
    console.log(`- Videos inserted: ${videos.length}`);
    console.log(`- Engagement events inserted: ${totalEvents}`);
    console.log(`- Video ID 8 ("Teaser: Upcoming Mechanical Keyboard Modding Guide") seeded with 0 events.`);

    return {
      productsCount: products.length,
      videosCount: videos.length,
      eventsCount: totalEvents
    };
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

if (require.main === module) {
  try {
    seed();
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
}

module.exports = { seed };
