import React, { useState, useEffect } from "react";
import { getQuiz, getLeaderboard, deleteQuiz } from "../api";
import { useToast } from "../context/ToastContext";
import FlashcardMode from "../components/FlashcardMode";
import QuizMode from "../components/QuizMode";
import Results from "../components/Results";

export default function QuizDetail({ quizId, onBack }) {
  const [quiz, setQuiz] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState(null); // null | "flashcard" | "quiz"
  const [result, setResult] = useState(null);
  const toast = useToast();

  useEffect(() => {
    async function load() {
      try {
        const [q, lb] = await Promise.all([getQuiz(quizId), getLeaderboard(quizId)]);
        setQuiz(q);
        setLeaderboard(lb);
      } catch {
        toast("Could not load quiz", "error");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [quizId, toast]);

  const handleDelete = async () => {
    if (!window.confirm("Delete this quiz? This cannot be undone.")) return;
    try {
      await deleteQuiz(quizId);
      toast("Quiz deleted", "success");
      onBack();
    } catch {
      toast("Failed to delete quiz", "error");
    }
  };

  const handleFinish = (res) => {
    setResult(res);
    setMode(null);
  };

  const handleRetry = () => {
    setResult(null);
    setMode(null);
  };

  if (loading) return <div className="loading"><div className="spinner" /><span>Loading...</span></div>;
  if (!quiz) return <div className="empty-state"><h3>Quiz not found</h3><button className="btn-primary" onClick={onBack}>← Back</button></div>;

  if (mode === "flashcard") {
    return <FlashcardMode quiz={quiz} onFinish={handleFinish} onBack={() => setMode(null)} />;
  }
  if (mode === "quiz") {
    return <QuizMode quiz={quiz} onFinish={handleFinish} onBack={() => setMode(null)} />;
  }
  if (result) {
    return <Results result={result} quiz={quiz} onRetry={handleRetry} onBack={onBack} onRefreshLB={() => getLeaderboard(quizId).then(setLeaderboard)} />;
  }

  return (
    <div>
      {/* HEADER */}
      <div className="quiz-detail-header">
        <button className="btn-secondary" onClick={onBack} style={{ marginBottom: "1.5rem" }}>
          ← Back
        </button>
        <div className="quiz-detail-eyebrow">{quiz.topic}</div>
        <div className="quiz-detail-title">{quiz.title}</div>
        <p style={{ color: "var(--muted)", fontSize: "1rem", marginBottom: "1rem", maxWidth: "600px" }}>{quiz.description}</p>
        <div className="quiz-detail-meta">
          <span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
            </svg>
            By {quiz.author}
          </span>
          <span>📇 {quiz.cards.length} cards</span>
          <span>▶ {quiz.plays} plays</span>
          <span>📅 {new Date(quiz.createdAt).toLocaleDateString()}</span>
        </div>
      </div>

      {/* CHOOSE MODE */}
      <div className="section-title" style={{ marginBottom: "1rem" }}>Choose a study mode</div>
      <div className="mode-cards">
        <div className="mode-card" onClick={() => setMode("flashcard")}>
          <div className="mode-icon">🃏</div>
          <div className="mode-title">Flashcards</div>
          <div className="mode-desc">Flip cards, reveal answers, and mark what you know</div>
        </div>
        <div className="mode-card" onClick={() => setMode("quiz")}>
          <div className="mode-icon">✏️</div>
          <div className="mode-title">Quiz Mode</div>
          <div className="mode-desc">Type answers and get scored — compete on the leaderboard</div>
        </div>
      </div>

      {/* PREVIEW CARDS */}
      <div className="section-title" style={{ marginBottom: "1rem" }}>Cards in this quiz</div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "2.5rem" }}>
        {quiz.cards.map((card, i) => (
          <div key={card.id} style={{
            background: "white", border: "1.5px solid var(--border)",
            borderRadius: "var(--radius)", padding: "1rem 1.25rem",
            display: "flex", gap: "1rem", alignItems: "flex-start"
          }}>
            <span style={{
              fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--muted)",
              background: "var(--cream)", borderRadius: "99px", padding: "2px 10px",
              flexShrink: 0, marginTop: "2px"
            }}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <div style={{ fontWeight: 500, marginBottom: "4px" }}>{card.question}</div>
              {card.hint && <div style={{ fontSize: "0.8125rem", color: "var(--muted)", fontStyle: "italic" }}>Hint: {card.hint}</div>}
            </div>
          </div>
        ))}
      </div>

      {/* LEADERBOARD */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
        <div className="section-title" style={{ marginBottom: 0 }}>Leaderboard</div>
        <button className="btn-danger" onClick={handleDelete}>Delete quiz</button>
      </div>
      <Leaderboard entries={leaderboard} />
    </div>
  );
}

function Leaderboard({ entries }) {
  if (entries.length === 0) return (
    <div className="empty-state" style={{ padding: "2rem" }}>
      <p>No scores yet — be the first to play!</p>
    </div>
  );
  const rankClass = (i) => i === 0 ? "gold" : i === 1 ? "silver" : i === 2 ? "bronze" : "";
  return (
    <div style={{ background: "white", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
      <table className="leaderboard-table">
        <thead>
          <tr>
            <th>#</th><th>Player</th><th>Score</th><th>%</th><th>Date</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e, i) => (
            <tr key={e.id}>
              <td><span className={`rank-badge ${rankClass(i)}`}>{i + 1}</span></td>
              <td style={{ fontWeight: 500 }}>{e.playerName}</td>
              <td>{e.score}/{e.total}</td>
              <td><span className="score-pill">{e.percentage}%</span></td>
              <td style={{ color: "var(--muted)", fontSize: "0.8125rem" }}>{new Date(e.date).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
