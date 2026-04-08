import React, { useState } from "react";
import "./styles/main.css";
import { ToastProvider } from "./context/ToastContext";
import Home from "./pages/Home";
import QuizDetail from "./pages/QuizDetail";
import LeaderboardPage from "./pages/LeaderboardPage";
import CreateQuizModal from "./components/CreateQuizModal";

export default function App() {
  const [page, setPage] = useState("home"); // "home" | "quiz" | "leaderboard"
  const [activeQuizId, setActiveQuizId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const navTo = (p) => { setPage(p); setActiveQuizId(null); };

  const handleViewQuiz = (id) => {
    setActiveQuizId(id);
    setPage("quiz");
    window.scrollTo(0, 0);
  };

  const handleCreated = (quiz) => {
    setShowCreate(false);
    setRefreshKey((k) => k + 1);
    handleViewQuiz(quiz.id);
  };

  return (
    <ToastProvider>
      <div className="app-shell">
        {/* TOP BAR */}
        <nav className="topbar">
          <a
            className="topbar-logo"
            href="#"
            onClick={(e) => { e.preventDefault(); navTo("home"); }}
          >
            Quiz<span className="dot">.</span>io
          </a>
          <div className="topbar-nav">
            <button className={`nav-btn ${page === "home" ? "active" : ""}`} onClick={() => navTo("home")}>
              Explore
            </button>
            <button className={`nav-btn ${page === "leaderboard" ? "active" : ""}`} onClick={() => navTo("leaderboard")}>
              Leaderboard
            </button>
            <button className="btn-primary" onClick={() => setShowCreate(true)}>
              + Create
            </button>
          </div>
        </nav>

        {/* MAIN */}
        <main className="main-content">
          {page === "home" && (
            <Home
              key={refreshKey}
              onViewQuiz={handleViewQuiz}
              onCreateQuiz={() => setShowCreate(true)}
            />
          )}
          {page === "quiz" && activeQuizId && (
            <QuizDetail
              quizId={activeQuizId}
              onBack={() => navTo("home")}
            />
          )}
          {page === "leaderboard" && <LeaderboardPage />}
        </main>

        {/* CREATE MODAL */}
        {showCreate && (
          <CreateQuizModal
            onClose={() => setShowCreate(false)}
            onCreate={handleCreated}
          />
        )}
      </div>
    </ToastProvider>
  );
}
