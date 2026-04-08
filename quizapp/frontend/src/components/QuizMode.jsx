import React, { useState, useRef, useEffect } from "react";
import { submitScore } from "../api";
import { useToast } from "../context/ToastContext";

function normalize(str) {
  return str.toLowerCase().trim().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ");
}

function checkAnswer(userAns, correctAns) {
  const u = normalize(userAns);
  const c = normalize(correctAns.split("—")[0]);
  if (u === c) return true;
  const words = c.split(" ").filter((w) => w.length > 3);
  const matches = words.filter((w) => u.includes(w));
  return words.length > 0 && matches.length >= Math.ceil(words.length * 0.6);
}

export default function QuizMode({ quiz, onFinish, onBack }) {
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(null);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState([]);
  const [playerName, setPlayerName] = useState("");
  const [namePrompt, setNamePrompt] = useState(true);
  const inputRef = useRef(null);
  const toast = useToast();

  const cards = quiz.cards;
  const current = cards[idx];
  const progress = ((idx) / cards.length) * 100;

  useEffect(() => {
    if (!namePrompt && !submitted && inputRef.current) inputRef.current.focus();
  }, [idx, namePrompt, submitted]);

  const handleStart = () => {
    if (!playerName.trim()) { toast("Enter your name", "error"); return; }
    setNamePrompt(false);
  };

  const handleSubmit = () => {
    if (!input.trim()) return;
    const isCorrect = checkAnswer(input, current.answer);
    const newScore = isCorrect ? score + 1 : score;
    if (isCorrect) setScore(newScore);
    setCorrect(isCorrect);
    setSubmitted(true);
    setResults([...results, { card: current, userAnswer: input, correct: isCorrect }]);
  };

  const handleNext = async () => {
    setInput("");
    setSubmitted(false);
    setCorrect(null);

    if (idx + 1 >= cards.length) {
      const finalScore = correct ? score : score;
      try {
        await submitScore({ quizId: quiz.id, playerName, score: results.filter(r => r.correct).length + (correct ? 1 : 0), total: cards.length });
      } catch { toast("Score not saved", "error"); }
      onFinish({
        score: results.filter(r => r.correct).length + (correct ? 1 : 0),
        total: cards.length,
        results: [...results],
        playerName,
        mode: "quiz"
      });
    } else {
      setIdx(idx + 1);
    }
  };

  if (namePrompt) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <div style={{ background: "white", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "2.5rem", width: "100%", maxWidth: "420px", textAlign: "center" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>✏️</div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem" }}>Quiz Mode</h2>
          <p style={{ color: "var(--muted)", fontSize: "0.9375rem", marginBottom: "1.5rem" }}>
            {cards.length} questions · Type your answers · Get scored
          </p>
          <div className="form-group" style={{ textAlign: "left" }}>
            <label className="form-label">Your name (for leaderboard)</label>
            <input
              className="form-input"
              placeholder="Enter your name..."
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleStart()}
              autoFocus
            />
          </div>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
            <button className="btn-secondary" onClick={onBack}>Cancel</button>
            <button className="btn-primary" onClick={handleStart}>Start →</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flashcard-arena">
      <button className="btn-secondary" onClick={onBack} style={{ alignSelf: "flex-start" }}>← Back</button>

      <div className="progress-track">
        <div className="progress-text">
          <span>{playerName}</span>
          <span>Question {idx + 1} of {cards.length}</span>
        </div>
        <div className="progress-bar-bg">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-text">
          <span style={{ color: "var(--green)" }}>✓ {results.filter(r => r.correct).length} correct</span>
          <span style={{ color: "var(--accent)" }}>✗ {results.filter(r => !r.correct).length} wrong</span>
        </div>
      </div>

      {/* QUESTION CARD */}
      <div style={{
        background: "white", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)",
        padding: "2.5rem", width: "100%", maxWidth: "560px", textAlign: "center",
        boxShadow: "var(--card-shadow)"
      }}>
        <div className="card-label" style={{ color: "var(--muted)" }}>Question {idx + 1}</div>
        <div className="card-question" style={{ marginBottom: "1.5rem" }}>{current.question}</div>
        {current.hint && !submitted && (
          <div style={{ fontSize: "0.8125rem", color: "var(--muted)", fontStyle: "italic", marginBottom: "1rem" }}>
            💡 Hint: {current.hint}
          </div>
        )}

        <input
          ref={inputRef}
          className="form-input"
          style={{ textAlign: "center", fontSize: "1rem" }}
          placeholder="Type your answer..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { submitted ? handleNext() : handleSubmit(); } }}
          disabled={submitted}
        />

        {submitted && (
          <div style={{
            marginTop: "1rem",
            padding: "1rem",
            borderRadius: "var(--radius)",
            background: correct ? "rgba(45,158,107,0.08)" : "rgba(232,72,85,0.08)",
            border: `1.5px solid ${correct ? "rgba(45,158,107,0.25)" : "rgba(232,72,85,0.25)"}`,
            textAlign: "left"
          }}>
            <div style={{ fontWeight: 600, color: correct ? "var(--green)" : "var(--accent)", marginBottom: "6px" }}>
              {correct ? "✓ Correct!" : "✗ Not quite"}
            </div>
            {!correct && (
              <div style={{ fontSize: "0.875rem" }}>
                <span style={{ color: "var(--muted)" }}>Your answer: </span>
                <span style={{ color: "var(--accent)" }}>{input}</span>
              </div>
            )}
            <div style={{ fontSize: "0.875rem", marginTop: "4px" }}>
              <span style={{ color: "var(--muted)" }}>Answer: </span>
              <span style={{ fontWeight: 500 }}>{current.answer}</span>
            </div>
          </div>
        )}
      </div>

      <div className="card-actions">
        {!submitted ? (
          <button className="btn-primary" onClick={handleSubmit} disabled={!input.trim()}>
            Submit answer
          </button>
        ) : (
          <button className="btn-primary" onClick={handleNext}>
            {idx + 1 >= cards.length ? "See results →" : "Next question →"}
          </button>
        )}
      </div>
    </div>
  );
}
