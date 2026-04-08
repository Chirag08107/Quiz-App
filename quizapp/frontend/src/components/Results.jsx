import React from "react";

const MESSAGES = [
  [100, "🏆 Perfect score! Absolute legend."],
  [80, "🌟 Excellent work! Almost flawless."],
  [60, "👍 Good effort! Keep it up."],
  [40, "📚 Decent start. More practice will help!"],
  [0, "💪 Don't give up — every expert was once a beginner."],
];

export default function Results({ result, quiz, onRetry, onBack }) {
  const { score, total, results, playerName, mode } = result;
  const pct = Math.round((score / total) * 100);
  const msg = MESSAGES.find(([min]) => pct >= min)?.[1] || MESSAGES[4][1];

  return (
    <div style={{ padding: "2rem 0" }}>
      <button className="btn-secondary" onClick={onBack} style={{ marginBottom: "2rem" }}>← Back to quiz</button>

      <div className="result-card">
        <div style={{ fontSize: "0.8125rem", color: "var(--muted)", marginBottom: "0.5rem", fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          {playerName} · {mode === "flashcard" ? "Flashcard" : "Quiz"} Mode
        </div>
        <div className="result-score">{pct}<span>%</span></div>
        <p className="result-msg">{msg}</p>

        <div className="result-breakdown">
          <div>
            <div className="result-stat-val" style={{ color: "var(--green)" }}>{score}</div>
            <div className="result-stat-lbl">Correct</div>
          </div>
          <div>
            <div className="result-stat-val" style={{ color: "var(--accent)" }}>{total - score}</div>
            <div className="result-stat-lbl">Wrong</div>
          </div>
          <div>
            <div className="result-stat-val">{total}</div>
            <div className="result-stat-lbl">Total</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button className="btn-secondary" onClick={onRetry}>Try again</button>
          <button className="btn-primary" onClick={onBack}>View leaderboard →</button>
        </div>
      </div>

      {/* DETAILED BREAKDOWN */}
      <div className="section-title" style={{ marginTop: "2.5rem", marginBottom: "1rem" }}>Review answers</div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {results.map((r, i) => (
          <div key={i} style={{
            background: "white", border: "1.5px solid var(--border)", borderRadius: "var(--radius)",
            padding: "1rem 1.25rem", borderLeft: `4px solid ${r.correct ? "var(--green)" : "var(--accent)"}`
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--muted)" }}>Q{i + 1}</span>
              <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: r.correct ? "var(--green)" : "var(--accent)" }}>
                {r.correct ? "✓ Correct" : "✗ Wrong"}
              </span>
            </div>
            <div style={{ fontWeight: 500, marginBottom: "4px" }}>{r.card.question}</div>
            {!r.correct && mode === "quiz" && r.userAnswer && (
              <div style={{ fontSize: "0.875rem", color: "var(--accent)", marginBottom: "4px" }}>
                Your answer: {r.userAnswer}
              </div>
            )}
            <div style={{ fontSize: "0.875rem", color: "var(--muted)" }}>
              <span style={{ fontWeight: 500, color: "var(--ink)" }}>Answer:</span> {r.card.answer}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
