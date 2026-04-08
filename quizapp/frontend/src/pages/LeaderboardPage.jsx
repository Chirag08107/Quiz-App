import React, { useState, useEffect } from "react";
import { getLeaderboard } from "../api";
import { useToast } from "../context/ToastContext";

export default function LeaderboardPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    getLeaderboard()
      .then(setEntries)
      .catch(() => toast("Could not load leaderboard", "error"))
      .finally(() => setLoading(false));
  }, [toast]);

  const rankClass = (i) => i === 0 ? "gold" : i === 1 ? "silver" : i === 2 ? "bronze" : "";
  const rankEmoji = (i) => i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : null;

  if (loading) return <div className="loading"><div className="spinner" /><span>Loading...</span></div>;

  return (
    <div>
      <div className="hero" style={{ paddingBottom: "2rem" }}>
        <span className="hero-eyebrow">🏆 Global Rankings</span>
        <h1>Leader<em>board</em></h1>
        <p className="hero-sub">Top scorers across all quizzes. Play a quiz to get on the board.</p>
      </div>

      {entries.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🏆</div>
          <h3>No scores yet</h3>
          <p>Be the first to complete a quiz!</p>
        </div>
      ) : (
        <div style={{ background: "white", border: "1.5px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
          {/* TOP 3 PODIUM */}
          {entries.length >= 3 && (
            <div style={{
              display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
              gap: "1px", background: "var(--border)", borderBottom: "1.5px solid var(--border)"
            }}>
              {[1, 0, 2].map((pos) => {
                const e = entries[pos];
                if (!e) return <div key={pos} />;
                return (
                  <div key={pos} style={{
                    background: pos === 0 ? "var(--ink)" : "var(--cream)",
                    padding: "1.5rem",
                    textAlign: "center",
                  }}>
                    <div style={{ fontSize: "1.75rem", marginBottom: "6px" }}>{rankEmoji(pos)}</div>
                    <div style={{
                      fontFamily: "var(--font-display)", fontSize: "1rem", fontWeight: 700,
                      color: pos === 0 ? "white" : "var(--ink)", marginBottom: "4px"
                    }}>
                      {e.playerName}
                    </div>
                    <div style={{
                      fontFamily: "var(--font-mono)", fontSize: "1.25rem", fontWeight: 500,
                      color: pos === 0 ? "rgba(250,248,244,0.9)" : "var(--muted)"
                    }}>
                      {e.percentage}%
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <table className="leaderboard-table">
            <thead>
              <tr><th>#</th><th>Player</th><th>Score</th><th>%</th><th>Date</th></tr>
            </thead>
            <tbody>
              {entries.map((e, i) => (
                <tr key={e.id}>
                  <td>
                    {rankEmoji(i)
                      ? <span style={{ fontSize: "1.1rem" }}>{rankEmoji(i)}</span>
                      : <span className={`rank-badge ${rankClass(i)}`}>{i + 1}</span>
                    }
                  </td>
                  <td style={{ fontWeight: 500 }}>{e.playerName}</td>
                  <td style={{ color: "var(--muted)", fontFamily: "var(--font-mono)", fontSize: "0.875rem" }}>{e.score}/{e.total}</td>
                  <td><span className="score-pill">{e.percentage}%</span></td>
                  <td style={{ color: "var(--muted)", fontSize: "0.8125rem" }}>{new Date(e.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
