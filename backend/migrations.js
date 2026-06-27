const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'spelling_db',
  password: 'postgres',
  port: 5432,
});

async function runMigrations() {
  try {
    console.log('Running database migrations...');

    // Create words table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS words (
        id SERIAL PRIMARY KEY,
        word VARCHAR(255) NOT NULL UNIQUE,
        antonym VARCHAR(255),
        synonym VARCHAR(255),
        current_week BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ words table ready');

    // Create test table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS test (
        date DATE NOT NULL,
        test_no SERIAL NOT NULL,
        user_name VARCHAR(50) NOT NULL,
        results JSONB NOT NULL,
        no_of_correct_answers INTEGER NOT NULL,
        PRIMARY KEY (date, test_no)
      )
    `);
    console.log('✓ test table ready');

    // Create volleyball_clinics table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS volleyball_clinics (
        id SERIAL PRIMARY KEY,
        date DATE NOT NULL,
        clubName VARCHAR(255) NOT NULL,
        address VARCHAR(500) NOT NULL,
        time TIME NOT NULL,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ volleyball_clinics table ready');

    console.log('All migrations completed successfully!');
    return true;
  } catch (err) {
    console.error('Migration error:', err.message);
    return false;
  }
}

module.exports = { runMigrations };
