const fs = require('fs');
const path = require('path');
const { getDatabase } = require('./database');

const SCHEMA_PATH = path.resolve(__dirname, 'schema.sql');

/**
 * Runs the database migrations by applying schema.sql
 * @param {string} [dbPath] - Optional custom DB path (used in tests/scripts)
 */
function migrate(dbPath) {
  const db = getDatabase(dbPath);
  try {
    const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
    db.exec(schemaSql);
    console.log('Database migration completed successfully.');
    return true;
  } catch (error) {
    console.error('Migration failed:', error.message);
    throw error;
  }
}

if (require.main === module) {
  try {
    migrate();
    process.exit(0);
  } catch (err) {
    process.exit(1);
  }
}

module.exports = { migrate };
