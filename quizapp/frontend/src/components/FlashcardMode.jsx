import React, { useState } from "react";
import { submitScore } from "../api";
import { useToast } from "../context/ToastContext";

export default function FlashcardMode({ quiz, onFinish, onBack }) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState([]);
  const [playerName, setPlayerName] = useState("");
  const [namePrompt, setNamePrompt] = useState(true);
  const toast = useToast();

  const cards = quiz.cards;
  const current = cards[idx];
  const progress = ((idx) / cards.length) * 100;

  const handleStart = () => {
    if (!playerName.trim()) { toast("Enter your name to continue", "error"); return; }
    setNamePrompt(false);
  };

  const handleAnswer = async (correct) => {
    const newScore = correct ? score + 1 : score;
    const newResults = [...results, { card: current, correct }];
    if (correct) setScore(newScore);
    setResults(newResults);
    setFlipped(false);

    if (idx + 1 >= cards.length) {
      try {
        await submitScore({ quizId: quiz.id, playerName, score: newScore, total: cards.length });
      } catch { toast("Score not saved", "error"); }
      onFinish({ score: newScore, total: cards.length, results: newResults, playerName, mode: "flashcard" });
    } else {
      setTimeout(() => setIdx(idx + 1), 200);
    }
  };

  if (namePrompt) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <div style={{ background: "white", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "2.5rem", width: "100%", maxWidth: "420px", textAlign: "center" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🃏</div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem" }}>Flashcard Mode</h2>
          <p style={{ color: "var(--muted)", fontSize: "0.9375rem", marginBottom: "1.5rem" }}>
            {cards.length} cards · Flip to reveal answers
          </p>
          <div className="form-group" style={{ textAlign: "left" }}>
            <label className="form-label">Your name</label>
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
          <span>Card {idx + 1} of {cards.length}</span>
        </div>
        <div className="progress-bar-bg">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-text">
          <span style={{ color: "var(--green)" }}>✓ {score} correct</span>
          <span style={{ color: "var(--accent)" }}>✗ {results.filter(r => !r.correct).length} incorrect</span>
        </div>
      </div>

      {/* FLASHCARD */}
      <div className="flashcard-scene" onClick={() => setFlipped(!flipped)} title="Click to flip">
        <div className={`flashcard-inner ${flipped ? "flipped" : ""}`}>
          <div className="flashcard-face flashcard-front">
            <div className="card-label">Question</div>
            <div className="card-question">{current.question}</div>
            {current.hint && !flipped && (
              <div className="card-hint">💡 {current.hint}</div>
            )}
            {!flipped && (
              <div className="flip-cue">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" />
                  <polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" />
                </svg>
                Click to flip
              </div>
            )}
          </div>
          <div className="flashcard-face flashcard-back">
            <div className="card-label" style={{ color: "rgba(250,248,244,0.5)" }}>Answer</div>
            <div className="card-answer">{current.answer}</div>
          </div>
        </div>
      </div>

      {/* ACTIONS */}
      {flipped ? (
        <div className="card-actions">
          <button className="action-btn action-btn-wrong" onClick={() => handleAnswer(false)}>
            <span>✗</span> Still learning
          </button>
          <button className="action-btn action-btn-skip" onClick={() => {
            setFlipped(false);
            if (idx + 1 < cards.length) setIdx(idx + 1);
          }}>
            Skip →
          </button>
          <button className="action-btn action-btn-right" onClick={() => handleAnswer(true)}>
            <span>✓</span> Got it!
          </button>
        </div>
      ) : (
        <div className="card-actions">
          <button className="action-btn action-btn-skip" onClick={() => {
            setFlipped(false);
            if (idx + 1 < cards.length) { setResults([...results, { card: current, correct: false }]); setIdx(idx + 1); }
          }}>
            Skip this card
          </button>
        </div>
      )}
    </div>
  );
}
