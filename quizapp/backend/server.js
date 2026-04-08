const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;
const DB_PATH = path.join(__dirname, "db.json");

app.use(cors());
app.use(express.json());

// ---------- Simple JSON "database" ----------
function readDB() {
  if (!fs.existsSync(DB_PATH)) {
    const seed = {
      quizzes: [
        {
          id: "q1",
          title: "JavaScript Fundamentals",
          topic: "Programming",
          description: "Test your knowledge of JS basics — variables, loops, and functions.",
          author: "Alex",
          createdAt: new Date().toISOString(),
          plays: 42,
          cards: [
            { id: "c1", question: "What does 'typeof null' return in JavaScript?", answer: "object — this is a known bug in JS that has been kept for legacy compatibility.", hint: "Think about primitive types" },
            { id: "c2", question: "What is a closure?", answer: "A function that retains access to its outer scope even after the outer function has returned.", hint: "Think about scope and inner functions" },
            { id: "c3", question: "What is the difference between '==' and '==='?", answer: "'==' checks value equality with type coercion. '===' checks both value and type (strict equality).", hint: "Type matters here" },
            { id: "c4", question: "What does the 'this' keyword refer to?", answer: "It refers to the execution context — in a method, it's the object; in a function, it's the global object (or undefined in strict mode).", hint: "Context is everything" },
            { id: "c5", question: "What is event bubbling?", answer: "When an event fires on an element, it propagates up through its ancestors in the DOM tree.", hint: "Think about DOM hierarchy" }
          ]
        },
        {
          id: "q2",
          title: "World Geography",
          topic: "Geography",
          description: "Capitals, continents, and countries — how well do you know the world?",
          author: "Priya",
          createdAt: new Date().toISOString(),
          plays: 31,
          cards: [
            { id: "c6", question: "What is the capital of Australia?", answer: "Canberra — not Sydney or Melbourne, which are common misconceptions.", hint: "It's not the largest city" },
            { id: "c7", question: "How many continents are there?", answer: "7 — Africa, Antarctica, Asia, Australia/Oceania, Europe, North America, and South America.", hint: "Count them on your hand... almost" },
            { id: "c8", question: "Which is the longest river in the world?", answer: "The Nile River in Africa, stretching approximately 6,650 km.", hint: "Think Africa" },
            { id: "c9", question: "What country has the most natural lakes?", answer: "Canada — with over 879,000 lakes, more than any other country.", hint: "Think North America" }
          ]
        },
        {
          id: "q3",
          title: "React & Modern Web",
          topic: "Programming",
          description: "From JSX to hooks — master React fundamentals.",
          author: "Dev",
          createdAt: new Date().toISOString(),
          plays: 58,
          cards: [
            { id: "c10", question: "What is JSX?", answer: "A syntax extension for JavaScript that lets you write HTML-like code inside JS. It gets compiled to React.createElement() calls.", hint: "It looks like HTML but isn't" },
            { id: "c11", question: "What is the difference between state and props?", answer: "Props are passed from parent to child (read-only). State is internal to a component and can be updated with setState or useState.", hint: "One flows in, one lives inside" },
            { id: "c12", question: "What does useEffect do?", answer: "It runs side effects (API calls, subscriptions, DOM updates) after render. The dependency array controls when it re-runs.", hint: "Think about lifecycle methods" },
            { id: "c13", question: "What is the virtual DOM?", answer: "A lightweight in-memory representation of the real DOM. React diffs it against the previous version to compute the minimum updates needed.", hint: "React's performance secret" }
          ]
        }
      ],
      leaderboard: []
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// ---------- Routes ----------

// GET all quizzes (with optional search)
app.get("/api/quizzes", (req, res) => {
  const db = readDB();
  const { search } = req.query;
  let quizzes = db.quizzes;
  if (search) {
    const q = search.toLowerCase();
    quizzes = quizzes.filter(
      (quiz) =>
        quiz.title.toLowerCase().includes(q) ||
        quiz.topic.toLowerCase().includes(q) ||
        quiz.description.toLowerCase().includes(q)
    );
  }
  const summary = quizzes.map(({ id, title, topic, description, author, createdAt, plays, cards }) => ({
    id, title, topic, description, author, createdAt, plays, cardCount: cards.length
  }));
  res.json(summary);
});

// GET single quiz
app.get("/api/quizzes/:id", (req, res) => {
  const db = readDB();
  const quiz = db.quizzes.find((q) => q.id === req.params.id);
  if (!quiz) return res.status(404).json({ error: "Quiz not found" });
  res.json(quiz);
});

// POST create quiz
app.post("/api/quizzes", (req, res) => {
  const { title, topic, description, author, cards } = req.body;
  if (!title || !cards || cards.length < 2) {
    return res.status(400).json({ error: "Title and at least 2 cards required" });
  }
  const db = readDB();
  const quiz = {
    id: uuidv4(),
    title,
    topic: topic || "General",
    description: description || "",
    author: author || "Anonymous",
    createdAt: new Date().toISOString(),
    plays: 0,
    cards: cards.map((c) => ({ id: uuidv4(), question: c.question, answer: c.answer, hint: c.hint || "" }))
  };
  db.quizzes.push(quiz);
  writeDB(db);
  res.status(201).json(quiz);
});

// DELETE quiz
app.delete("/api/quizzes/:id", (req, res) => {
  const db = readDB();
  const idx = db.quizzes.findIndex((q) => q.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  db.quizzes.splice(idx, 1);
  writeDB(db);
  res.json({ success: true });
});

// POST submit score
app.post("/api/scores", (req, res) => {
  const { quizId, playerName, score, total } = req.body;
  const db = readDB();
  const quiz = db.quizzes.find((q) => q.id === quizId);
  if (quiz) quiz.plays = (quiz.plays || 0) + 1;
  db.leaderboard = db.leaderboard || [];
  db.leaderboard.push({
    id: uuidv4(),
    quizId,
    playerName: playerName || "Anonymous",
    score,
    total,
    percentage: Math.round((score / total) * 100),
    date: new Date().toISOString()
  });
  db.leaderboard.sort((a, b) => b.percentage - a.percentage);
  db.leaderboard = db.leaderboard.slice(0, 100);
  writeDB(db);
  res.json({ success: true });
});

// GET leaderboard
app.get("/api/leaderboard", (req, res) => {
  const db = readDB();
  const { quizId } = req.query;
  let board = db.leaderboard || [];
  if (quizId) board = board.filter((e) => e.quizId === quizId);
  res.json(board.slice(0, 20));
});

app.listen(PORT, () => console.log(`Quiz API running on http://localhost:${PORT}`));
