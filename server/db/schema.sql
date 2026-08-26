-- SQLite Database Schema for Shoppable Video Analytics Dashboard

-- Enable Foreign Key Constraint Support
PRAGMA foreign_keys = ON;

-- 1. Products Table
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL CHECK (price >= 0),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. Videos Table
CREATE TABLE IF NOT EXISTS videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    video_url TEXT NOT NULL,
    title TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 3. Engagement Events Table
CREATE TABLE IF NOT EXISTS engagement_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    video_id INTEGER NOT NULL,
    event_type TEXT NOT NULL CHECK (event_type IN ('view', 'click', 'add_to_cart')),
    timestamp TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
);

-- 4. Indexes for Performance Optimization
CREATE INDEX IF NOT EXISTS idx_videos_product_id ON videos(product_id);
CREATE INDEX IF NOT EXISTS idx_events_video_id ON engagement_events(video_id);
CREATE INDEX IF NOT EXISTS idx_events_event_type ON engagement_events(event_type);
CREATE INDEX IF NOT EXISTS idx_events_video_event ON engagement_events(video_id, event_type);
