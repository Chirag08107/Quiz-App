import React, { useState } from "react";
import { createQuiz } from "../api";
import { useToast } from "../context/ToastContext";

const TOPICS = ["Programming", "Geography", "Science", "History", "Math", "Language", "General"];

const emptyCard = () => ({ question: "", answer: "", hint: "" });

export default function CreateQuizModal({ onClose, onCreate }) {
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("General");
  const [description, setDescription] = useState("");
  const [author, setAuthor] = useState("");
  const [cards, setCards] = useState([emptyCard(), emptyCard()]);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const updateCard = (i, field, val) => {
    const next = [...cards];
    next[i] = { ...next[i], [field]: val };
    setCards(next);
  };

  const removeCard = (i) => {
    if (cards.length <= 2) { toast("Minimum 2 cards required", "error"); return; }
    setCards(cards.filter((_, idx) => idx !== i));
  };

  const handleSave = async () => {
    if (!title.trim()) { toast("Quiz title is required", "error"); return; }
    const validCards = cards.filter((c) => c.question.trim() && c.answer.trim());
    if (validCards.length < 2) { toast("At least 2 complete cards required", "error"); return; }
    setSaving(true);
    try {
      const quiz = await createQuiz({ title, topic, description, author, cards: validCards });
      toast("Quiz created!", "success");
      onCreate(quiz);
    } catch (e) {
      toast(e.message || "Failed to create quiz", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>Create a new quiz</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* QUIZ META */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">Quiz title *</label>
              <input className="form-input" placeholder="e.g. JavaScript Fundamentals" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Topic</label>
              <select className="form-select" value={topic} onChange={(e) => setTopic(e.target.value)}>
                {TOPICS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Author name</label>
              <input className="form-input" placeholder="Your name" value={author} onChange={(e) => setAuthor(e.target.value)} />
            </div>
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">Description</label>
              <textarea className="form-textarea" style={{ minHeight: "60px" }} placeholder="Brief description of this quiz..." value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>

          {/* DIVIDER */}
          <div style={{ borderTop: "1.5px solid var(--border)", margin: "0.5rem 0 1.25rem", position: "relative" }}>
            <span style={{
              position: "absolute", top: "-10px", left: "50%", transform: "translateX(-50%)",
              background: "var(--paper)", padding: "0 12px",
              fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--muted)",
              letterSpacing: "0.1em", textTransform: "uppercase"
            }}>
              Cards · {cards.filter(c => c.question && c.answer).length} complete
            </span>
          </div>

          {/* CARDS */}
          {cards.map((card, i) => (
            <div className="card-builder" key={i}>
              <div className="card-builder-num">Card {i + 1}</div>
              <button className="card-remove" onClick={() => removeCard(i)} title="Remove card">✕</button>
              <div className="form-group">
                <label className="form-label">Question *</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: "64px" }}
                  placeholder="What is your question?"
                  value={card.question}
                  onChange={(e) => updateCard(i, "question", e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Answer *</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: "64px" }}
                  placeholder="The correct answer..."
                  value={card.answer}
                  onChange={(e) => updateCard(i, "answer", e.target.value)}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Hint <span style={{ fontWeight: 400, color: "var(--muted)" }}>(optional)</span></label>
                <input
                  className="form-input"
                  placeholder="A helpful hint..."
                  value={card.hint}
                  onChange={(e) => updateCard(i, "hint", e.target.value)}
                />
              </div>
            </div>
          ))}

          <button
            className="btn-secondary"
            style={{ width: "100%", justifyContent: "center" }}
            onClick={() => setCards([...cards, emptyCard()])}
          >
            + Add card
          </button>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Create quiz →"}
          </button>
        </div>
      </div>
    </div>
  );
}
