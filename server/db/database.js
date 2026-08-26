const { DatabaseSync } = require('node:sqlite');
const path = require('path');
require('dotenv').config();

const DEFAULT_DB_PATH = path.resolve(__dirname, 'videoselz.db');

/**
 * Creates and configures a new SQLite database connection
 * @param {string} [dbPath] - Path to the SQLite file or ':memory:'
 * @returns {DatabaseSync} Connected SQLite database instance
 */
function getDatabase(dbPath = process.env.DB_PATH || DEFAULT_DB_PATH) {
  const db = new DatabaseSync(dbPath);

  // Enforce foreign key constraints
  db.exec('PRAGMA foreign_keys = ON;');
  
  // Use WAL (Write-Ahead Logging) mode for improved concurrent read/write performance
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  return db;
}

// Default singleton instance for standard app operations
let defaultDb = null;

function getDbInstance(dbPath = process.env.DB_PATH || DEFAULT_DB_PATH) {
  if (!defaultDb || (dbPath && defaultDb.path !== dbPath)) {
    defaultDb = getDatabase(dbPath);
    defaultDb.path = dbPath;
  }
  return defaultDb;
}

function resetDbInstance() {
  defaultDb = null;
}

module.exports = {
  getDatabase,
  getDbInstance,
  resetDbInstance
};

