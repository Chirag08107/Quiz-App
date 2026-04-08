# Quiz.io — Collaborative Flashcard Studio

A beautiful full-stack quiz and flashcard app built with React (frontend) and Node.js/Express (backend).

## Features

- 🔍 **Search quizzes** by topic, title, or keyword
- 🃏 **Flashcard mode** — flip cards, reveal answers, mark correct/incorrect
- ✏️ **Quiz mode** — type answers, get scored, climb the leaderboard
- ➕ **Create quizzes** — add cards with questions, answers, and hints
- 🏆 **Leaderboard** — global and per-quiz rankings
- 💾 **Persistent storage** — JSON file backend, no database setup needed

---

## Project Structure

```
quizapp/
├── backend/          ← Node.js + Express API
│   ├── server.js
│   ├── db.json       ← auto-generated on first run
│   └── package.json
└── frontend/         ← React app
    ├── public/
    └── src/
        ├── App.jsx
        ├── api.js
        ├── styles/main.css
        ├── context/ToastContext.jsx
        ├── pages/
        │   ├── Home.jsx
        │   ├── QuizDetail.jsx
        │   └── LeaderboardPage.jsx
        └── components/
            ├── FlashcardMode.jsx
            ├── QuizMode.jsx
            ├── Results.jsx
            └── CreateQuizModal.jsx
```

---

## Setup & Run

You need **Node.js 16+** installed.

### 1. Start the Backend

```bash
cd backend
npm install
npm start
```

The API runs at **http://localhost:5000**

A `db.json` file is auto-created with 3 sample quizzes on first run.

### 2. Start the Frontend

Open a **new terminal**:

```bash
cd frontend
npm install
npm start
```

The React app opens at **http://localhost:3000**

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/quizzes` | List all quizzes |
| GET | `/api/quizzes?search=js` | Search quizzes |
| GET | `/api/quizzes/:id` | Get a single quiz with cards |
| POST | `/api/quizzes` | Create a quiz |
| DELETE | `/api/quizzes/:id` | Delete a quiz |
| POST | `/api/scores` | Submit a score |
| GET | `/api/leaderboard` | Global leaderboard |
| GET | `/api/leaderboard?quizId=x` | Per-quiz leaderboard |

---

## Curriculum Coverage

| Module | Covered by |
|--------|-----------|
| M1 – WWW, HTTP, URLs | API calls, client-server architecture |
| M2 – HTML | JSX components, semantic structure |
| M3 – CSS | `main.css` with full design system |
| M4 – JS, DOM, Forms | Event handlers, form inputs, fetch API |
| M5 – Advanced JS | Loops in card rendering, filter logic |
| M6 – React basics | Components, JSX, props |
| M7 – Advanced React | State, hooks, context, routing (page state) |
