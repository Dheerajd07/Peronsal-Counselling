const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = 4000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Database
const db = new sqlite3.Database(path.join(__dirname, 'db.sqlite'));

// Create tables
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS journal (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT,
      note TEXT,
      urge INTEGER,
      ts INTEGER
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS breathing (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT,
      duration INTEGER,
      cycles INTEGER,
      ts INTEGER
    )
  `);
});

// --- Journal Routes --- //
app.post('/api/journal', (req, res) => {
  const { date, note, urge } = req.body;
  const ts = Date.now();
  db.run(
    `INSERT INTO journal (date, note, urge, ts) VALUES (?, ?, ?, ?)`,
    [date, note, urge, ts],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get(`SELECT * FROM journal WHERE id = ?`, [this.lastID], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row);
      });
    }
  );
});

app.get('/api/journal', (req, res) => {
  db.all(`SELECT * FROM journal ORDER BY ts DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.delete('/api/journal', (req, res) => {
  db.run(`DELETE FROM journal`, [], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'All journal entries deleted' });
  });
});

// --- Breathing Routes --- //
app.post('/api/breathing', (req, res) => {
  let { date, duration, cycles } = req.body;
  const ts = Date.now();

  // Default values
  if (!date) {
    date = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  }
  if (cycles === undefined) {
    cycles = null; // optional
  }

  db.run(
    `INSERT INTO breathing (date, duration, cycles, ts) VALUES (?, ?, ?, ?)`,
    [date, duration, cycles, ts],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get(`SELECT * FROM breathing WHERE id = ?`, [this.lastID], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row);
      });
    }
  );
});

app.get('/api/breathing', (req, res) => {
  db.all(`SELECT * FROM breathing ORDER BY ts DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
