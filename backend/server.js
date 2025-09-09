// backend/server.js
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
// const bodyParser = require('body-parser'); // not needed with modern express
const cors = require('cors');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const app = express();
const port = 4000;

// --- Middleware ---
app.use(cors());
// Replace body-parser with built-ins
app.use(express.json());           // [uses Express 4+ JSON parser]
app.use(express.urlencoded({ extended: true }));

// Absolute path to sibling ../frontend
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

// Serve static assets from frontend (HTML, CSS, JS, images)
app.use(express.static(FRONTEND_DIR));

// --- Database ---
const db = new sqlite3.Database(path.join(__dirname, 'db.sqlite'));

// Create tables if they don't exist
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS journal (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT,
    note TEXT,
    urge INTEGER,
    ts INTEGER
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS breathing (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT,
    duration INTEGER,
    cycles INTEGER,
    ts INTEGER
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS kegel (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT,
    reps INTEGER,
    sets INTEGER,
    ts INTEGER
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS startstop (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT,
    attempts INTEGER,
    success INTEGER,
    ts INTEGER
  )`);
});

// --- API Endpoints ---

// Journal
app.post('/api/journal', (req, res) => {
  const { date, note, urge, ts } = req.body;
  db.run(
    `INSERT INTO journal (date, note, urge, ts) VALUES (?, ?, ?, ?)`,
    [date, note, urge, ts],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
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
    res.json({ message: 'All journal entries deleted.' });
  });
});

// Breathing
app.post('/api/breathing', (req, res) => {
  const { date, duration, cycles, ts } = req.body;
  db.run(
    `INSERT INTO breathing (date, duration, cycles, ts) VALUES (?, ?, ?, ?)`,
    [date, duration, cycles, ts],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});

app.get('/api/breathing', (req, res) => {
  db.all(`SELECT * FROM breathing ORDER BY ts DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.delete('/api/breathing', (req, res) => {
  db.run(`DELETE FROM breathing`, [], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'All breathing logs deleted.' });
  });
});

// Kegel
app.post('/api/kegel', (req, res) => {
  const { date, reps, sets, ts } = req.body;
  db.run(
    `INSERT INTO kegel (date, reps, sets, ts) VALUES (?, ?, ?, ?)`,
    [date, reps, sets, ts],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});

app.get('/api/kegel', (req, res) => {
  db.all(`SELECT * FROM kegel ORDER BY ts DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Start/Stop
app.post('/api/startstop', (req, res) => {
  const { date, attempts, success, ts } = req.body;
  db.run(
    `INSERT INTO startstop (date, attempts, success, ts) VALUES (?, ?, ?, ?)`,
    [date, attempts, success, ts],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});

app.get('/api/startstop', (req, res) => {
  db.all(`SELECT * FROM startstop ORDER BY ts DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// PDF Export
app.get('/api/export/pdf', (req, res) => {
  const doc = new PDFDocument({ autoFirstPage: true });
  res.setHeader('Content-Disposition', 'attachment; filename="report.pdf"');
  res.setHeader('Content-Type', 'application/pdf');

  doc.pipe(res);

  doc.fontSize(20).text('Control & Mindful Arousal Trainer Report', { align: 'center' });
  doc.moveDown();

  // Journal
  db.all(`SELECT * FROM journal ORDER BY ts DESC`, [], (err, journals) => {
    if (err) {
      doc.text('Error loading journal.').moveDown();
    } else {
      doc.fontSize(16).text('Journal Entries', { underline: true });
      doc.moveDown();
      if (!journals.length) {
        doc.text('No journal entries found.');
      } else {
        journals.forEach((j) => {
          doc.fontSize(12).text(`Date: ${j.date || '-'}`);
          doc.text(`Note: ${j.note || '-'}`);
          doc.text(`Urge Level: ${j.urge ?? '-'}`);
          doc.moveDown();
        });
      }
    }

    // Breathing
    db.all(`SELECT * FROM breathing ORDER BY ts DESC`, [], (errB, breathings) => {
      doc.addPage();
      doc.fontSize(16).text('Breathing Logs', { underline: true });
      doc.moveDown();
      if (errB) {
        doc.text('Error loading breathing logs.');
      } else if (!breathings.length) {
        doc.text('No breathing logs found.');
      } else {
        breathings.forEach((b) => {
          doc.fontSize(12).text(`Date: ${b.date || '-'}`);
          doc.text(`Duration: ${b.duration ?? '-'} seconds`);
          doc.text(`Cycles: ${b.cycles ?? '-'}`);
          doc.moveDown();
        });
      }

      // Kegel
      db.all(`SELECT * FROM kegel ORDER BY ts DESC`, [], (errK, kegels) => {
        doc.addPage();
        doc.fontSize(16).text('Kegel Logs', { underline: true });
        doc.moveDown();
        if (errK) {
          doc.text('Error loading kegel logs.');
        } else if (!kegels.length) {
          doc.text('No kegel logs found.');
        } else {
          kegels.forEach((k) => {
            doc.fontSize(12).text(`Date: ${k.date || '-'}`);
            doc.text(`Repetitions: ${k.reps ?? '-'}`);
            doc.text(`Sets: ${k.sets ?? '-'}`);
            doc.moveDown();
          });
        }

        // Start/Stop
        db.all(`SELECT * FROM startstop ORDER BY ts DESC`, [], (errS, startstops) => {
          doc.addPage();
          doc.fontSize(16).text('Start/Stop Logs', { underline: true });
          doc.moveDown();
          if (errS) {
            doc.text('Error loading start/stop logs.');
          } else if (!startstops.length) {
            doc.text('No start/stop logs found.');
          } else {
            startstops.forEach((s) => {
              doc.fontSize(12).text(`Date: ${s.date || '-'}`);
              doc.text(`Attempts: ${s.attempts ?? '-'}`);
              doc.text(`Successes: ${s.success ?? '-'}`);
              doc.moveDown();
            });
          }

          // Finalize after last query
          doc.end();
        });
      });
    });
  });
});

// --- Root route -> index.html (ensure "/" loads UI) ---
app.get('/', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

// Start server
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
