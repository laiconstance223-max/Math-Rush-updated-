const firebaseConfig = {
  apiKey: "AIzaSyCs1M-vF3wbCl3yCZw8citxGOrEg1fIytk",
  authDomain: "constance-27df3.firebaseapp.com",
  projectId: "constance-27df3",
  storageBucket: "constance-27df3.firebasestorage.app",
  messagingSenderId: "336821132208",
  appId: "1:336821132208:web:43b59a527e8f8067419475"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

/* PASSWORDS */
const SEC2_SINGLE_PASSWORD = "MRSEC2OPEN";
const SEC3_SINGLE_PASSWORD = "MRSEC3OPEN";
const FULL_UNLOCK_PASSWORD = "MRFULLOPEN";
const BUNDLE_PASSWORD = "BUNDLEOPEN";

const SOUND = {
  correct: "https://assets.codepen.io/17113576/Correct%20Sound%20Effect.mp3",
  wrong: "https://assets.codepen.io/17113576/Wrong%20Sound%20Effect.mp3",
  countdown: "https://assets.codepen.io/17113576/10s%20Countdown.mp3"
};

let state = JSON.parse(localStorage.getItem("mathRushPaymentGameV2")) || {
  playerName: "",
  sec2Unlocked: false,
  sec3Unlocked: false,
  progress: {
    sec1: { index: 0, completed: false },
    sec2: { index: 0, completed: false },
    sec3: { index: 0, completed: false }
  },
  questions: {
    sec1: [],
    sec2: [],
    sec3: []
  }
};

let currentSec = "sec1";
let time = 60;
let timer = null;
let played10 = false;
let score = 0;
let streak = 0;
let currentQuestion = null;

function saveState() {
  localStorage.setItem("mathRushPaymentGameV2", JSON.stringify(state));
}

function play(url) {
  new Audio(url).play().catch(() => {});
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function format(n) {
  return Number.isInteger(n) ? n : Number(n.toFixed(2));
}

function isUnlocked(sec) {
  if (sec === "sec1") return true;
  if (sec === "sec2") return state.sec2Unlocked;
  if (sec === "sec3") return state.sec3Unlocked;
}

function generateQuestion(sec) {
  let a, b, c, ans, q;
  let type = rand(1, 8);

  if (sec === "sec1") {
    if (type === 1) {
      a = rand(80, 250); b = rand(10, 40); c = rand(3, 9);
      q = `${a} - ${b} × ${c} = ?`; ans = a - b * c;
    } else if (type === 2) {
      a = rand(20, 80); b = rand(10, 60); c = rand(2, 5);
      q = `(${a} + ${b}) ÷ ${c} = ?`; ans = (a + b) / c;
    } else if (type === 3) {
      a = rand(4, 15); b = rand(3, 12);
      q = `${a}² + ${b}² = ?`; ans = a * a + b * b;
    } else if (type === 4) {
      a = rand(100, 600);
      q = `10% of ${a} = ?`; ans = a * 0.1;
    } else if (type === 5) {
      ans = rand(5, 25); b = rand(8, 30);
      q = `x + ${b} = ${ans + b}, x = ?`;
    } else if (type === 6) {
      a = rand(5, 18); b = rand(6, 15);
      q = `${a} × ${b} = ?`; ans = a * b;
    } else if (type === 7) {
      a = rand(100, 400);
      q = `25% of ${a} = ?`; ans = a * 0.25;
    } else {
      a = rand(-50, 80); b = rand(-30, 70);
      q = `${a} + ${b} = ?`; ans = a + b;
    }
  }

  if (sec === "sec2") {
    if (type === 1) {
      a = rand(3, 12); b = rand(8, 20); c = rand(4, 18);
      q = `${a}(${b} + ${c}) = ?`; ans = a * (b + c);
    } else if (type === 2) {
      a = rand(120, 600);
      q = `15% of ${a} = ?`; ans = a * 0.15;
    } else if (type === 3) {
      a = rand(4, 15); ans = rand(6, 25); b = rand(10, 40);
      q = `${a}x + ${b} = ${a * ans + b}, x = ?`;
    } else if (type === 4) {
      a = rand(4, 12); b = rand(4, 12);
      q = `${a}² + ${b}² = ?`; ans = a * a + b * b;
    } else if (type === 5) {
      a = rand(150, 600);
      q = `Increase ${a} by 10% = ?`; ans = a * 1.1;
    } else if (type === 6) {
      a = rand(100, 250); b = rand(10, 35); c = rand(3, 8);
      q = `${a} - ${b} × ${c} = ?`; ans = a - b * c;
    } else if (type === 7) {
      a = rand(2, 9); b = rand(2, 9); c = rand(20, 80);
      q = `${a}² × ${b} + ${c} = ?`; ans = a * a * b + c;
    } else {
      a = rand(60, 160); b = rand(20, 80); c = rand(2, 6);
      q = `(${a} + ${b}) ÷ ${c} = ?`; ans = (a + b) / c;
    }
  }

  if (sec === "sec3") {
    if (type === 1) {
      a = rand(3, 8); b = rand(4, 10);
      q = `${a}³ + ${b}² = ?`; ans = a * a * a + b * b;
    } else if (type === 2) {
      a = rand(4, 18); b = rand(10, 50);
      q = `If x = ${a}, 3x + ${b} = ?`; ans = 3 * a + b;
    } else if (type === 3) {
      a = rand(200, 900);
      q = `20% of ${a} = ?`; ans = a * 0.2;
    } else if (type === 4) {
      a = rand(3, 12); ans = rand(6, 20); b = rand(10, 50);
      q = `${a}x - ${b} = ${a * ans - b}, x = ?`;
    } else if (type === 5) {
      a = rand(40, 120); b = rand(20, 90); c = rand(2, 8);
      q = `(${a} + ${b}) ÷ ${c} = ?`; ans = (a + b) / c;
    } else if (type === 6) {
      a = rand(100, 300); b = rand(20, 60); c = rand(4, 12);
      q = `${a} + ${b} × ${c} = ?`; ans = a + b * c;
    } else if (type === 7) {
      a = rand(150, 500);
      q = `Decrease ${a} by 15% = ?`; ans = a * 0.85;
    } else {
      a = rand(3, 10); b = rand(2, 6); c = rand(10, 60);
      q = `${a}³ - ${b}² + ${c} = ?`; ans = a * a * a - b * b + c;
    }
  }

  return { q, ans: format(ans) };
}

function generateSet(sec) {
  let arr = [];
  for (let i = 0; i < 30; i++) arr.push(generateQuestion(sec));
  return arr;
}

["sec1", "sec2", "sec3"].forEach(sec => {
  if (!state.questions[sec] || state.questions[sec].length !== 30) {
    state.questions[sec] = generateSet(sec);
  }
});
saveState();

function makeOptions(correct) {
  const options = new Set([correct]);
  while (options.size < 4) {
    let wrong = Number.isInteger(correct)
      ? correct + rand(-25, 25)
      : format(correct + (Math.random() * 10 - 5));
    if (wrong !== correct) options.add(wrong);
  }
  return [...options].sort(() => Math.random() - 0.5);
}

function updateUI() {
  document.getElementById("playerDisplay").textContent = "👤 " + (state.playerName || "Player");
  document.getElementById("scoreValue").textContent = score;
  document.getElementById("streakValue").textContent = streak;
  document.getElementById("timeValue").textContent = time + "s";

  const p = state.progress[currentSec];
  document.getElementById("progressValue").textContent = `${Math.min(p.index + 1, 30)} / 30`;

  document.querySelector('[data-sec="sec2"]').textContent = state.sec2Unlocked ? "Sec 2" : "Sec 2 🔒";
  document.querySelector('[data-sec="sec3"]').textContent = state.sec3Unlocked ? "Sec 3" : "Sec 3 🔒";
}

function renderQuestion() {
  const p = state.progress[currentSec];

  if (p.completed) {
    document.getElementById("questionText").textContent = `${currentSec.toUpperCase()} completed!`;
    document.getElementById("answersGrid").innerHTML = "";
    updateUI();
    return;
  }

  currentQuestion = state.questions[currentSec][p.index];
  document.getElementById("questionText").textContent = `Q${p.index + 1}. ${currentQuestion.q}`;

  const box = document.getElementById("answersGrid");
  box.innerHTML = "";

  makeOptions(currentQuestion.ans).forEach(answer => {
    const btn = document.createElement("button");
    btn.className = "answer-btn";
    btn.textContent = answer;
    btn.onclick = () => checkAnswer(answer);
    box.appendChild(btn);
  });

  updateUI();
}

function startGame() {
  if (!state.playerName) return alert("Please enter your name");

  if (!isUnlocked(currentSec)) {
    showPaymentPopup(currentSec);
    return;
  }

  if (state.progress[currentSec].completed) {
    document.getElementById("feedback").textContent = "This section is already completed.";
    document.getElementById("feedback").style.color = "#7c3aed";
    return;
  }

  score = 0;
  streak = 0;
  time = 60;
  played10 = false;

  document.getElementById("feedback").textContent = "";
  document.getElementById("mainPage").style.display = "none";
  document.getElementById("finishModal").classList.add("hidden");

  renderQuestion();
  startTimer();
}

function startTimer() {
  clearInterval(timer);
  timer = setInterval(() => {
    time--;
    updateUI();

    if (time === 10 && !played10) {
      played10 = true;
      play(SOUND.countdown);
    }

    if (time <= 0) finishGame(false);
  }, 1000);
}

function checkAnswer(value) {
  const p = state.progress[currentSec];

  if (value === currentQuestion.ans) {
    score += 10;
    streak++;
    play(SOUND.correct);

    document.getElementById("feedback").textContent = "Correct! 🎉";
    document.getElementById("feedback").style.color = "green";

    if (p.index < 29) {
      p.index++;
      saveState();
      setTimeout(renderQuestion, 250);
    } else {
      p.completed = true;
      saveState();
      setTimeout(() => finishGame(true), 350);
    }
  } else {
    streak = 0;
    play(SOUND.wrong);
    document.getElementById("feedback").textContent = "Wrong! Try again 😅";
    document.getElementById("feedback").style.color = "red";
  }

  updateUI();
}

function getStars(score) {
  if (score >= 250) return 3;
  if (score >= 150) return 2;
  return 1;
}

async function finishGame(completed) {
  clearInterval(timer);

  const stars = getStars(score);

  document.getElementById("awardText").textContent = completed ? "Section Completed! 🎉" : "Time Up!";
  document.getElementById("starsRow").textContent = "⭐".repeat(stars) + "☆".repeat(3 - stars);
  document.getElementById("finalScore").textContent = "Score: " + score;

  try {
    await db.collection("leaderboard").add({
      name: state.playerName || "Player",
      score: score,
      section: currentSec,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (error) {
    console.error("Firebase save error:", error);
  }

  await loadLeaderboard();

  document.getElementById("finishModal").classList.remove("hidden");

  if (completed && currentSec === "sec1" && !state.sec2Unlocked) {
    setTimeout(() => showPaymentPopup("sec2"), 900);
  }

  if (completed && currentSec === "sec2" && !state.sec3Unlocked) {
    setTimeout(() => showPaymentPopup("sec3"), 900);
  }
}

async function loadLeaderboard() {
  const box = document.getElementById("leaderboardList");
  box.innerHTML = "";

  try {
    const snapshot = await db.collection("leaderboard").orderBy("score", "desc").limit(10).get();
    let rank = 1;

    snapshot.forEach(doc => {
      const data = doc.data();
      const row = document.createElement("div");
      row.className = "leaderboard-item";
      row.innerHTML = `
        <div>${rank}</div>
        <div>${data.name || "Player"}</div>
        <div>${data.score || 0}</div>
      `;
      box.appendChild(row);
      rank++;
    });

    if (rank === 1) {
      box.innerHTML = `
        <div class="leaderboard-item">
          <div>-</div>
          <div>No records yet</div>
          <div>-</div>
        </div>
      `;
    }
  } catch (error) {
    console.error("Firebase load error:", error);
    box.innerHTML = `
      <div class="leaderboard-item">
        <div>-</div>
        <div>Leaderboard error</div>
        <div>-</div>
      </div>
    `;
  }
}

function showPaymentPopup(sec) {
  document.getElementById("paymentModal").classList.remove("hidden");
  document.getElementById("codeArea").classList.add("hidden");
  document.getElementById("unlockInput").value = "";
  document.getElementById("unlockMsg").textContent = "";

  if (sec === "sec2") {
    document.getElementById("paymentText").textContent =
      "Sec 1 completed! Purchase Sec 2 single game, full unlock, or bundle access.";
  } else {
    document.getElementById("paymentText").textContent =
      "Sec 2 completed! Purchase Sec 3 single game, full unlock, or bundle access.";
  }
}

function unlockNext() {
  const code = document.getElementById("unlockInput").value.trim();
  const msg = document.getElementById("unlockMsg");

  if (code === SEC2_SINGLE_PASSWORD && state.progress.sec1.completed) {
    state.sec2Unlocked = true;
    currentSec = "sec2";
    msg.textContent = "Sec 2 unlocked!";
    msg.style.color = "green";
  } else if (code === SEC3_SINGLE_PASSWORD && state.progress.sec2.completed) {
    state.sec3Unlocked = true;
    currentSec = "sec3";
    msg.textContent = "Sec 3 unlocked!";
    msg.style.color = "green";
  } else if (code === FULL_UNLOCK_PASSWORD || code === BUNDLE_PASSWORD) {
    state.sec2Unlocked = true;
    state.sec3Unlocked = true;
    currentSec = state.progress.sec1.completed ? "sec2" : "sec1";
    msg.textContent = "Full access unlocked!";
    msg.style.color = "green";
  } else {
    msg.textContent = "Wrong password or previous section not completed.";
    msg.style.color = "red";
    return;
  }

  saveState();
  updateActiveButton();
  updateUI();

  setTimeout(() => {
    document.getElementById("paymentModal").classList.add("hidden");
    renderQuestion();
  }, 500);
}

function updateActiveButton() {
  document.querySelectorAll(".section-btn").forEach(btn => {
    btn.classList.remove("active");
    if (btn.dataset.sec === currentSec) btn.classList.add("active");
  });
}

document.getElementById("startGameBtn").onclick = () => {
  const name = document.getElementById("mainNameInput").value.trim();
  if (!name) return alert("Please enter your name");

  state.playerName = name;
  saveState();

  document.getElementById("mainPage").style.display = "none";
  updateUI();
};

document.getElementById("startBtn").onclick = startGame;

document.querySelectorAll(".section-btn").forEach(btn => {
  btn.onclick = () => {
    const sec = btn.dataset.sec;

    if (!isUnlocked(sec)) {
      showPaymentPopup(sec);
      return;
    }

    clearInterval(timer);
    currentSec = sec;
    score = 0;
    streak = 0;
    time = 60;
    updateActiveButton();
    renderQuestion();
  };
});

document.getElementById("fakePayBtn").onclick = () => {
  document.getElementById("codeArea").classList.remove("hidden");
};

document.getElementById("unlockBtn").onclick = unlockNext;

document.getElementById("closePaymentBtn").onclick = () => {
  document.getElementById("paymentModal").classList.add("hidden");
};

document.getElementById("homeBtn").onclick = () => {
  clearInterval(timer);
  document.getElementById("mainPage").style.display = "flex";
};

document.getElementById("resetBtn").onclick = () => {
  clearInterval(timer);
  localStorage.removeItem("mathRushPaymentGameV2");

  state = {
    playerName: "",
    sec2Unlocked: false,
    sec3Unlocked: false,
    progress: {
      sec1: { index: 0, completed: false },
      sec2: { index: 0, completed: false },
      sec3: { index: 0, completed: false }
    },
    questions: {
      sec1: generateSet("sec1"),
      sec2: generateSet("sec2"),
      sec3: generateSet("sec3")
    }
  };

  currentSec = "sec1";
  score = 0;
  streak = 0;
  time = 60;

  saveState();

  document.getElementById("mainNameInput").value = "";
  document.getElementById("mainPage").style.display = "flex";
  document.getElementById("finishModal").classList.add("hidden");
  document.getElementById("paymentModal").classList.add("hidden");
  document.getElementById("answersGrid").innerHTML = "";
  document.getElementById("feedback").textContent = "";
  document.getElementById("questionText").textContent = "Choose a section to begin";

  updateActiveButton();
  updateUI();
};

document.getElementById("playAgainBtn").onclick = () => {
  document.getElementById("finishModal").classList.add("hidden");

  if (state.progress[currentSec].completed) {
    document.getElementById("feedback").textContent =
      "Section completed. Choose or unlock the next section.";
    document.getElementById("feedback").style.color = "#7c3aed";
    return;
  }

  startGame();
};

time = 60;
updateActiveButton();
updateUI();

if (state.playerName) {
  document.getElementById("mainPage").style.display = "none";
}