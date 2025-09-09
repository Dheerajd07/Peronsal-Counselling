-- Journal table
CREATE TABLE IF NOT EXISTS journal (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT,
  note TEXT,
  urge INTEGER,
  ts INTEGER
);

-- Breathing table
CREATE TABLE IF NOT EXISTS breathing (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT,
  duration INTEGER,
  cycles INTEGER,
  ts INTEGER
);

-- Kegel table
CREATE TABLE IF NOT EXISTS kegel (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT,
  reps INTEGER,
  sets INTEGER,
  ts INTEGER
);

-- Start/Stop table
CREATE TABLE IF NOT EXISTS startstop (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT,
  attempts INTEGER,
  success INTEGER,
  ts INTEGER
);
