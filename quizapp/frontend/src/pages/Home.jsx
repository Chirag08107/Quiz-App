import React, { useState, useEffect, useCallback } from "react";
import { getQuizzes } from "../api";
import { useToast } from "../context/ToastContext";

const TOPICS = ["All", "Programming", "Geography", "Science", "History", "Math", "Language", "General"];

export default function Home({ onViewQuiz, onCreateQuiz }) {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [input, setInput] = useState("");
  const [topic, setTopic] = useState("All");
  const toast = useToast();

  const load = useCallback(async (q) => {
    setLoading(true);
    try {
      const data = await getQuizzes(q);
      setQuizzes(data);
    } catch {
      toast("Could not reach the server. Is the backend running?", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { load(""); }, [load]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(input);
    setTopic("All");
    load(input);
  };

  const handleTopic = (t) => {
    setTopic(t);
    setInput("");
    setSearch("");
    load(t === "All" ? "" : t);
  };

  const filtered = topic !== "All" && !search
    ? quizzes.filter((q) => q.topic === topic)
    : quizzes;

  const totalCards = quizzes.reduce((a, q) => a + (q.cardCount || 0), 0);
  const totalPlays = quizzes.reduce((a, q) => a + (q.plays || 0), 0);

  return (
    <div>
      {/* HERO */}
      <div className="hero">
        <span className="hero-eyebrow">✦ Collaborative Learning</span>
        <h1>Quiz & <em>Flashcard</em><br />Studio</h1>
        <p className="hero-sub">
          Create quizzes, study with interactive flashcards, and compete on the leaderboard — all in one place.
        </p>

        <form className="search-bar" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search by topic, title, or keyword..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <div className="stats-row">
          <div className="stat-item">
            <div className="stat-num">{quizzes.length}</div>
            <div className="stat-label">Quizzes</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">{totalCards}</div>
            <div className="stat-label">Flashcards</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">{totalPlays}</div>
            <div className="stat-label">Quiz plays</div>
          </div>
        </div>
      </div>

      {/* TOPIC FILTERS */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "1.5rem" }}>
        <div className="topic-filters" style={{ marginBottom: 0 }}>
          {TOPICS.map((t) => (
            <button
              key={t}
              className={`topic-chip ${topic === t && !search ? "active" : ""}`}
              onClick={() => handleTopic(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={onCreateQuiz}>
          <span>+</span> Create Quiz
        </button>
      </div>

      {/* RESULTS LABEL */}
      {search && (
        <div style={{ marginBottom: "1rem", fontSize: "0.875rem", color: "var(--muted)" }}>
          {filtered.length} result{filtered.length !== 1 ? "s" : ""} for <strong>"{search}"</strong>
          <button
            style={{ marginLeft: "8px", background: "none", border: "none", color: "var(--accent)", cursor: "pointer", fontSize: "0.875rem" }}
            onClick={() => { setInput(""); setSearch(""); load(""); }}
          >
            Clear
          </button>
        </div>
      )}

      {/* QUIZ GRID */}
      {loading ? (
        <div className="loading">
          <div className="spinner" />
          <span>Loading quizzes...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No quizzes found</h3>
          <p style={{ marginBottom: "1.5rem" }}>Try a different keyword or topic</p>
          <button className="btn-primary" onClick={onCreateQuiz}>Create one →</button>
        </div>
      ) : (
        <>
          <div className="section-title">
            {search ? "Results" : topic === "All" ? "All Quizzes" : topic}
          </div>
          <div className="quiz-grid">
            {filtered.map((quiz) => (
              <QuizCard key={quiz.id} quiz={quiz} onClick={() => onViewQuiz(quiz.id)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function QuizCard({ quiz, onClick }) {
  const topicColors = {
    Programming: "var(--sky)", Geography: "var(--green)", Science: "var(--purple)",
    History: "var(--gold)", Math: "var(--accent)", General: "var(--muted)",
  };
  const color = topicColors[quiz.topic] || "var(--muted)";

  return (
    <div className="quiz-card" onClick={onClick}>
      <div className="quiz-card-topic" style={{ color }}>{quiz.topic}</div>
      <div className="quiz-card-title">{quiz.title}</div>
      <div className="quiz-card-desc">{quiz.description}</div>
      <div className="quiz-card-meta">
        <span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
          </svg>
          {quiz.author}
        </span>
        <span>
          <span className="badge-count">{quiz.cardCount} cards</span>
          <span style={{ marginLeft: "8px" }}>▶ {quiz.plays} plays</span>
        </span>
      </div>
    </div>
  );
}
