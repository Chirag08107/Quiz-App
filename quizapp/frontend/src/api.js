const BASE = "http://localhost:5000/api";

export async function getQuizzes(search = "") {
  const url = search ? `${BASE}/quizzes?search=${encodeURIComponent(search)}` : `${BASE}/quizzes`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch quizzes");
  return res.json();
}

export async function getQuiz(id) {
  const res = await fetch(`${BASE}/quizzes/${id}`);
  if (!res.ok) throw new Error("Quiz not found");
  return res.json();
}

export async function createQuiz(data) {
  const res = await fetch(`${BASE}/quizzes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to create quiz");
  }
  return res.json();
}

export async function deleteQuiz(id) {
  const res = await fetch(`${BASE}/quizzes/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete");
  return res.json();
}

export async function submitScore(data) {
  const res = await fetch(`${BASE}/scores`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to submit score");
  return res.json();
}

export async function getLeaderboard(quizId = "") {
  const url = quizId ? `${BASE}/leaderboard?quizId=${quizId}` : `${BASE}/leaderboard`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch leaderboard");
  return res.json();
}
