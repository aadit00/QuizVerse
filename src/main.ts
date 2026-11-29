import { ApiQuestion, Question, QuizResult } from "./types.js";
import { load, save } from "./storage.js";

const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;

function decode(s: string): string {
  const t = document.createElement("textarea");
  t.innerHTML = s;
  return t.value;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function fetchQuestions(amount: string, category: string, difficulty: string): Promise<Question[]> {
  const url = `https://opentdb.com/api.php?amount=${amount}&category=${category}&difficulty=${difficulty}&type=multiple`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Network error. Please try again.");
  const data = await res.json();
  if (data.response_code !== 0) throw new Error("Not enough questions. Try different settings.");
  return (data.results as ApiQuestion[]).map((q) => ({
    text: decode(q.question),
    correct: decode(q.correct_answer),
    options: shuffle([q.correct_answer, ...q.incorrect_answers].map(decode)),
  }));
}

// Closure: left aur interval id private rehte hain
function createTimer(seconds: number, onTick: (s: number) => void, onEnd: () => void) {
  let left = seconds;
  onTick(left);
  const id = window.setInterval(() => {
    left--;
    onTick(left);
    if (left <= 0) {
      clearInterval(id);
      onEnd();
    }
  }, 1000);
  return () => clearInterval(id);
}

let questions: Question[] = [];
let index = 0;
let score = 0;
let streak = 0;
let studyMode = false;
let name = "";
let level = "";
let stopTimer: () => void = () => {};

function show(id: string): void {
  ["start-screen", "quiz-screen", "result-screen"].forEach((s) => {
    $(s).hidden = s !== id;
  });
}

function startQuiz(qs: Question[]): void {
  questions = qs;
  index = 0;
  score = 0;
  streak = 0;
  $<HTMLButtonElement>("fifty").disabled = false;
  show("quiz-screen");
  showQuestion();
}

function showQuestion(): void {
  const q = questions[index];
  $("progress").textContent = `Question ${index + 1}/${questions.length}`;
  $("bar-fill").style.width = `${(index / questions.length) * 100}%`;
  $("score").textContent = `Score: ${score} | Streak: ${streak}`;
  $("question").textContent = q.text;
  const box = $("options");
  box.innerHTML = "";
  q.options.forEach((opt) => {
    const b = document.createElement("button");
    b.className = "option";
    b.textContent = opt;
    b.addEventListener("click", () => answer(opt));
    box.appendChild(b);
  });
  stopTimer = createTimer(
    15,
    (s) => {
      $("timer").textContent = `⏱ ${s}s`;
      $("timer").classList.toggle("danger", s <= 5);
    },
    () => answer(null)
  );
}

function answer(choice: string | null): void {
  stopTimer();
  const q = questions[index];
  document.querySelectorAll<HTMLButtonElement>(".option").forEach((b) => {
    b.disabled = true;
    if (b.textContent === q.correct) b.classList.add("correct");
    else if (b.textContent === choice) b.classList.add("wrong");
  });

  let mistakes = load<Question[]>("mistakes", []);
  if (choice === q.correct) {
    score++;
    streak++;
    if (studyMode) mistakes = mistakes.filter((m) => m.text !== q.text);
  } else {
    streak = 0;
    if (!mistakes.some((m) => m.text === q.text)) mistakes.push(q);
  }
  save("mistakes", mistakes);
  $("score").textContent = `Score: ${score} | Streak: ${streak}`;

  setTimeout(() => {
    index++;
    if (index < questions.length) showQuestion();
    else finish();
  }, 1200);
}

function finish(): void {
  $("bar-fill").style.width = "100%";
  if (!studyMode) {
    const board = load<QuizResult[]>("leaderboard", []);
    board.push({ name, score, total: questions.length, difficulty: level });
    board.sort((a, b) => b.score - a.score);
    save("leaderboard", board.slice(0, 10));
  }
  $("final-score").textContent = `${name}, you scored ${score}/${questions.length}`;
  show("result-screen");
}

function renderLeaderboard(): void {
  const board = load<QuizResult[]>("leaderboard", []);
  $("leaderboard").innerHTML = board
    .map((r) => `<tr><td>${r.name}</td><td>${r.score}/${r.total}</td><td>${r.difficulty}</td></tr>`)
    .join("");
}

// 50:50 lifeline
$<HTMLButtonElement>("fifty").addEventListener("click", (e) => {
  const q = questions[index];
  const wrong = shuffle(q.options.filter((o) => o !== q.correct)).slice(0, 2);
  document.querySelectorAll<HTMLButtonElement>(".option").forEach((b) => {
    if (wrong.includes(b.textContent ?? "")) {
      b.disabled = true;
      b.style.opacity = "0.3";
    }
  });
  (e.target as HTMLButtonElement).disabled = true;
});

$("start-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $<HTMLButtonElement>("start-btn");
  btn.disabled = true;
  $("error").textContent = "";
  try {
    name = $<HTMLInputElement>("name").value.trim();
    level = $<HTMLSelectElement>("difficulty").value;
    studyMode = false;
    const qs = await fetchQuestions(
      $<HTMLSelectElement>("amount").value,
      $<HTMLSelectElement>("category").value,
      level
    );
    startQuiz(qs);
  } catch (err) {
    $("error").textContent = (err as Error).message;
  } finally {
    btn.disabled = false;
  }
});

$("revise-btn").addEventListener("click", () => {
  const mistakes = load<Question[]>("mistakes", []);
  if (mistakes.length === 0) {
    $("error").textContent = "No mistakes saved yet. Play a quiz first!";
    return;
  }
  name = $<HTMLInputElement>("name").value.trim() || "Student";
  studyMode = true;
  startQuiz(mistakes);
});

$("again").addEventListener("click", () => {
  renderLeaderboard();
  show("start-screen");
});

renderLeaderboard();