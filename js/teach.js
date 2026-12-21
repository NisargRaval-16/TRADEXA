/* teach.js - Teach Academy tabs + Quiz */

/* 3. FULL-PAGE TEACH ACADEMY CONTROLS */
function toggleTeachPage() {
  const page = document.getElementById('teach-page');
  page.style.display = (page.style.display === 'flex') ? 'none' : 'flex';
}

function switchCourseTab(e, modId) {
  document.querySelectorAll('.teach-nav-item').forEach(i => i.classList.remove('active'));
  document.querySelectorAll('.course-section').forEach(s => s.classList.remove('active'));
  e.target.classList.add('active');
  document.getElementById(`course-${modId}`).classList.add('active');
}

/* ===== TRADING QUIZ ===== */
const QUIZ_QUESTIONS = [
  {
    q: "What is the maximum amount of capital you should risk on a single trade according to the 1% Golden Risk Rule?",
    options: ["5%", "1%", "10%", "20%"],
    answer: 1,
    topic: "Risk Management"
  },
  {
    q: "Which candlestick pattern indicates a potential bullish reversal?",
    options: ["Bearish Engulfing", "Bullish Engulfing", "Doji", "Hammer"],
    answer: 1,
    topic: "Price Action"
  },
  {
    q: "What happens during a 'liquidity sweep'?",
    options: ["Price moves sideways for hours", "Price grabs stop-losses before reversing", "Volume drops to zero", "Indicators turn red"],
    answer: 1,
    topic: "Liquidity & Order Flow"
  },
  {
    q: "What is the recommended action after 2 consecutive losses?",
    options: ["Double your position size", "Switch to a higher timeframe", "Walk away and take a break", "Revenge trade immediately"],
    answer: 2,
    topic: "Trading Psychology"
  },
  {
    q: "A Profit Factor below 1.0 means what?",
    options: ["You are highly profitable", "Your strategy is losing money", "You need more leverage", "You should increase trade size"],
    answer: 1,
    topic: "Backtesting & Metrics"
  }
];

let currentQuizIndex = 0;
let quizScore = 0;
let quizAnswered = false;

function startQuiz() {
  currentQuizIndex = 0;
  quizScore = 0;
  quizAnswered = false;
  document.getElementById('quiz-modal').style.display = 'flex';
  document.getElementById('quiz-result').style.display = 'none';
  document.getElementById('quiz-restart-btn').style.display = 'none';
  renderQuizQuestion();
}

function closeQuiz() {
  document.getElementById('quiz-modal').style.display = 'none';
}

function renderQuizQuestion() {
  const qData = QUIZ_QUESTIONS[currentQuizIndex];
  const content = document.getElementById('quiz-content');
  const nextBtn = document.getElementById('quiz-next-btn');
  
  quizAnswered = false;
  nextBtn.style.display = 'none';
  nextBtn.innerText = currentQuizIndex === QUIZ_QUESTIONS.length - 1 ? "FINISH" : "NEXT ➔";

  let html = `<div class="quiz-question-text">${currentQuizIndex + 1}. ${qData.q}</div>`;
  qData.options.forEach((opt, idx) => {
    html += `<button class="quiz-option" onclick="submitAnswer(${idx})">${opt}</button>`;
  });
  content.innerHTML = html;
}

function submitAnswer(selectedIndex) {
  if (quizAnswered) return;
  quizAnswered = true;
  
  const qData = QUIZ_QUESTIONS[currentQuizIndex];
  const options = document.querySelectorAll('.quiz-option');
  
  options.forEach((btn, idx) => {
    if (idx === qData.answer) btn.classList.add('correct');
    else if (idx === selectedIndex) btn.classList.add('wrong');
    btn.style.pointerEvents = 'none';
  });

  if (selectedIndex === qData.answer) quizScore++;
  
  document.getElementById('quiz-next-btn').style.display = 'inline-block';
}

function nextQuizQuestion() {
  currentQuizIndex++;
  if (currentQuizIndex < QUIZ_QUESTIONS.length) {
    renderQuizQuestion();
  } else {
    showQuizResult();
  }
}

function showQuizResult() {
  document.getElementById('quiz-content').innerHTML = '';
  document.getElementById('quiz-next-btn').style.display = 'none';
  document.getElementById('quiz-result').style.display = 'block';
  document.getElementById('quiz-restart-btn').style.display = 'inline-block';

  const scoreEl = document.getElementById('quiz-score-text');
  const feedbackEl = document.getElementById('quiz-feedback-text');

  scoreEl.innerText = `You scored ${quizScore} / ${QUIZ_QUESTIONS.length}`;

  if (quizScore === QUIZ_QUESTIONS.length) {
    feedbackEl.innerText = "Perfect score! You have a solid grasp of trading fundamentals. Keep practicing in Bar Replay mode to reinforce these concepts.";
    feedbackEl.style.color = 'var(--accent-green)';
  } else if (quizScore >= 3) {
    feedbackEl.innerText = "Good job! Review the modules you missed. Focus on mastering risk management and psychology before risking real capital.";
    feedbackEl.style.color = 'var(--accent-gold)';
  } else {
    feedbackEl.innerText = "Keep studying! Re-read the TEACH modules carefully. It's better to lose in paper trading than in the real market.";
    feedbackEl.style.color = 'var(--accent-red)';
  }
}