// Get all test results
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const { runMigrations } = require('./backend/migrations');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'spelling_db',
  password: 'postgres',
  port: 5432,
});

// Run migrations on startup
runMigrations();


// Get all words with antonym and synonym
app.get('/words', async (req, res) => {
  try {
    console.log('Fetching words from database');
    const result = await pool.query('SELECT word, antonym, synonym, current_week FROM words');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Insert a new word with antonym and synonym
app.post('/words', async (req, res) => {
  const { word, antonym, synonym, current_week } = req.body;
  if (!word || typeof word !== 'string') {
    return res.status(400).json({ error: 'Word is required and must be a string.' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO words (word, antonym, synonym, current_week) VALUES ($1, $2, $3, $4) RETURNING *',
      [word, antonym || null, synonym || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/words/:word', async (req, res) => {
  const word = req.params.word;
  try {
    await pool.query('DELETE FROM words WHERE word = $1', [word]);
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/words/bulk', async (req, res) => {
  const words = req.body.words;
  if (!Array.isArray(words) || words.length === 0) {
    return res.status(400).json({ error: 'words must be a non-empty array.' });
  }
  const values = [];
  const params = [];
  words.forEach((item, i) => {
    values.push(`($${i * 4 + 1}, $${i * 4 + 2}, $${i * 4 + 3}, $${i * 4 + 4})`);
    params.push(item.word || '', item.antonym || '', item.synonym || '', item.current_week || true);
  });
  try {
    const result = await pool.query(
      `INSERT INTO words (word, antonym, synonym, current_week) VALUES ${values.join(', ')} RETURNING *`,
      params
    );
    res.status(201).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete all words endpoint
app.delete('/words', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM words');
    res.status(200).json({ success: true, deleted: result.rowCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save spelling test results
app.post('/test', async (req, res) => {
  const { user, date, results } = req.body;
  if (!user || !date || !Array.isArray(results) || results.length === 0) {
    return res.status(400).json({ error: 'user, date, and non-empty results array required.' });
  }
  // Count correct answers
  const no_of_correct_answers = results.filter(r => r.correct).length;
  try {
    const insertQuery = `INSERT INTO test (date, user_name, results, no_of_correct_answers) VALUES ($1, $2, $3, $4) RETURNING date, test_no, user_name, no_of_correct_answers`;
    const values = [date, user, JSON.stringify(results), no_of_correct_answers];
    const result = await pool.query(insertQuery, values);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/test', async (req, res) => {
  try {
    const result = await pool.query('SELECT date, test_no, user_name, no_of_correct_answers, results FROM test ORDER BY date DESC, test_no DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Volleyball Clinic endpoints
app.get('/volleyball-clinics', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM volleyball_clinics ORDER BY date DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/volleyball-clinics', async (req, res) => {
  const { date, clubName, address, time, notes } = req.body;
  if (!date || !clubName || !address || !time) {
    return res.status(400).json({ error: 'date, clubName, address, and time are required.' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO volleyball_clinics (date, clubName, address, time, notes) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [date, clubName, address, time, notes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/volleyball-clinics/:id', async (req, res) => {
  const { id } = req.params;
  const { date, clubName, address, time, notes } = req.body;
  if (!date || !clubName || !address || !time) {
    return res.status(400).json({ error: 'date, clubName, address, and time are required.' });
  }
  try {
    const result = await pool.query(
      'UPDATE volleyball_clinics SET date = $1, clubName = $2, address = $3, time = $4, notes = $5 WHERE id = $6 RETURNING *',
      [date, clubName, address, time, notes || null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Clinic not found.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/volleyball-clinics/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM volleyball_clinics WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Clinic not found.' });
    }
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.listen(3001, () => {
  console.log('Server running on port 3001');
});
