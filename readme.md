# 🧘 Control Trainer App

A **self-improvement tracker** designed to help users practice:

- Journaling their progress & urges
- Breathing exercises
- Stop–Start training cycles
- Kegel exercises
- Visualization prompts
- Weekly checklists for structured improvement

The app runs on a **Node.js + Express backend** with **SQLite** as a persistent database, and a **vanilla JavaScript frontend**.

---

## 📂 Project Structure

personal-counselling/
│
├── backend/
│   ├── server.js        # Express server, APIs, SQLite database setup
│   ├── db.sqlite        # SQLite database file (auto-created if missing)
│   ├── schema.sql       # Optional schema file (tables are created by server.js)
│   ├── package.json     # Node.js dependencies
│   └── package-lock.json
│
├── frontend/
│   ├── index.html       # Main UI
│   ├── style.css        # Styling
│   └── script.js        # Frontend logic (checklists, breathing, journal, etc.)
│
└── README.md            # Project documentation (this file)


---

## ⚙️ Tech Stack

- **Frontend:** HTML, CSS, Vanilla JavaScript  
- **Backend:** Node.js (Express.js)  
- **Database:** SQLite3 (lightweight, file-based DB)  

---

## 🚀 Setup & Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-repo/personal-counselling.git
   cd personal-counselling
   cd backend

## Install dependencies

npm install

## Start the Backend Server
node backend/server.js
|
|The server will run at:
👉 http://localhost:4000

http://localhost:4000

📱 Accessing on Mobile

Make sure your PC and mobile are on the same WiFi network.

Find your PC’s local IP address (example: 192.168.1.5).

On your mobile browser, visit:

http://192.168.1.5:4000

🗄️ Database (SQLite)

The database file is backend/db.sqlite.
It is auto-created by server.js if missing.

Tables
journal
Column	Type	Description
id	INTEGER	Primary key
date	TEXT	Date of entry (YYYY-MM-DD)
note	TEXT	Journal note
urge	INTEGER	Urge level (0–10)
ts	INTEGER	Timestamp of entry
breathing
Column	Type	Description
id	INTEGER	Primary key
date	TEXT	Session date
duration	INTEGER	Duration in seconds
cycles	INTEGER	Number of breathing cycles (reserved for future use)
ts	INTEGER	Timestamp of entry
🌐 API Endpoints
Journal

POST /api/journal → Add new entry

{ "date": "2025-08-30", "note": "Felt calmer today", "urge": 6 }


GET /api/journal → Get all entries (latest first)

DELETE /api/journal → Delete all journal entries

Breathing

POST /api/breathing → Log breathing session

{ "date": "2025-08-30", "duration": 180, "cycles": 10 }


GET /api/breathing → Get all breathing logs

🎨 Frontend Features

Weekly Checklists

4 structured weeks (w1–w4) with progressive tasks

State saved in localStorage (browser only)

Breathing Circle

Animated breathing guide

Logs duration to DB when stopped/reset

Stop–Start Trainer

3 × 60s stimulation + 30s pause cycles

Kegel Trainer

10 guided squeeze–relax reps

Visualization Prompts

Deck of calming, control-focused mental exercises

Journal

Daily notes + urge logging

View history or clear all logs

Export Progress

Download JSON with:

Active week

Checklist state

Journal entries

Breathing logs

🔑 Key Notes for Developers

schema.sql is optional; server.js auto-creates DB tables.

Checklist progress is still in localStorage; consider moving it to DB for multi-device sync.

API is minimal — no authentication or user management. Add if needed.

If moving to production, consider:

Reverse proxy with Nginx

HTTPS setup

Migration from SQLite → PostgreSQL/MySQL for scaling

📌 Future Improvements

✅ Save weekly checklist state to DB

✅ Add user accounts (multi-user support)

✅ Improve mobile UI (responsive design tweaks)

✅ Add charts/graphs for urge & breathing progress

✅ Deploy on free hosting (Railway, Render, Vercel backend)


👨‍💻 Author:dheerajd07

Built with ❤️ for self-improvement & habit training.
Feel free to fork, modify, and contribute.

