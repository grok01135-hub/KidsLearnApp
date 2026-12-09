(function () {
  "use strict";

  const css = "numbers-upgrade.css";
  let currentNumber = 1;
  let quizAnswer = 0;

  function speak(value) {
    if (!("speechSynthesis" in window)) {
      alert("Speech is not supported on this device.");
      return;
    }
    speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance(String(value));
    msg.rate = 0.85;
    speechSynthesis.speak(msg);
  }

  function openNumbers() {
    if (document.getElementById("num-overlay")) return;

    const overlay = document.createElement("div");
    overlay.id = "num-overlay";
    overlay.innerHTML = `
      <div class="num-panel">
        <div class="num-header">
          <div><h2>🔢 Numbers & Maths</h2>
          <p>Let's learn and have fun!</p></div>
          <button id="num-close" aria-label="Close">✕</button>
        </div>

        <nav class="num-tabs">
          <button data-tab="chart" class="active">1–100</button>
          <button data-tab="practice">Practice</button>
          <button data-tab="maths">Maths</button>
          <button data-tab="quiz">Quiz</button>
        </nav>

        <section id="num-chart" class="num-section">
          <h3>Tap a number to learn it</h3>
          <div id="num-grid" class="num-grid"></div>
          <div class="num-selected">
            <span id="num-big">1</span>
            <div>
              <p id="num-words">One</p>
              <button id="num-speak">🔊 Listen</button>
            </div>
          </div>
        </section>

        <section id="num-practice" class="num-section" hidden>
          <h3>✍️ Number tracing</h3>
          <p>Trace the number with your finger.</p>
          <div class="num-trace-number" id="num-trace-label">1</div>
          <canvas id="num-canvas" width="600" height="260"></canvas>
          <div class="num-actions">
            <button id="num-clear">Clear</button>
            <button id="num-next">Next number ➜</button>
          </div>
          <p class="num-small">You can also practise writing the number on paper.</p>
        </section>

        <section id="num-maths" class="num-section" hidden>
          <h3>➕ Addition and subtraction</h3>
          <div class="num-math-card">
            <p id="num-question">2 + 3 = ?</p>
            <input id="num-answer" type="number" inputmode="numeric" placeholder="Your answer">
            <button id="num-check">Check answer</button>
            <p id="num-feedback" aria-live="polite"></p>
            <button id="num-new-question">New question</button>
          </div>
          <h3>Compare numbers</h3>
          <p class="num-compare">Choose the correct sign:</p>
          <div class="num-compare-row">
            <button data-sign=">">Greater than &gt;</button>
            <button data-sign="<">Less than &lt;</button>
            <button data-sign="=">Equal to =</button>
          </div>
          <p id="num-compare-question"></p>
          <p id="num-compare-feedback" aria-live="polite"></p>
        </section>

        <section id="num-quiz" class="num-section" hidden>
          <h3>⭐ Number quiz</h3>
          <p id="num-quiz-question">What number comes after 5?</p>
          <div id="num-quiz-options" class="num-quiz-options"></div>
          <p id="num-quiz-feedback" aria-live="polite"></p>
          <button id="num-quiz-next">Next question</button>
          <p id="num-score">Score: 0</p>
        </section>
      </div>`;

    document.body.appendChild(overlay);

    const grid = overlay.querySelector("#num-grid");
    for (let i = 1; i <= 100; i++) {
      const b = document.createElement("button");
      b.textContent = i;
      b.addEventListener("click", () => selectNumber(i));
      grid.appendChild(b);
    }

    function selectNumber(n) {
      currentNumber = n;
      overlay.querySelector("#num-big").textContent = n;
      overlay.querySelector("#num-words").textContent = numberWords(n);
      overlay.querySelector("#num-trace-label").textContent = n;
      speak(n);
    }

    function numberWords(n) {
      const ones = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
      const tens = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
      if (n < 20) return ones[n];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? "-" + ones[n % 10] : "");
      return "one hundred";
    }

    overlay.querySelector("#num-close").onclick = () => overlay.remove();
    overlay.querySelector("#num-speak").onclick = () => speak(currentNumber);

    overlay.querySelectorAll(".num-tabs button").forEach(button => {
      button.onclick = () => {
        overlay.querySelectorAll(".num-tabs button").forEach(x => x.classList.remove("active"));
        button.classList.add("active");
        overlay.querySelectorAll(".num-section").forEach(x => x.hidden = true);
        overlay.querySelector("#num-" + button.dataset.tab).hidden = false;
      };
    });

    const canvas = overlay.querySelector("#num-canvas");
    const ctx = canvas.getContext("2d");
    let drawing = false;
    function position(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * canvas.width / r.width,
        y: (e.clientY - r.top) * canvas.height / r.height
      };
    }
    canvas.addEventListener("pointerdown", e => {
      drawing = true;
      canvas.setPointerCapture(e.pointerId);
      const p = position(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    });
    canvas.addEventListener("pointermove", e => {
      if (!drawing) return;
      const p = position(e);
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#2865cc";
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });
    ["pointerup", "pointercancel"].forEach(ev => canvas.addEventListener(ev, () => drawing = false));

    overlay.querySelector("#num-clear").onclick = () => ctx.clearRect(0, 0, canvas.width, canvas.height);
    overlay.querySelector("#num-next").onclick = () => {
      selectNumber(currentNumber >= 100 ? 1 : currentNumber + 1);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    let a, b, operation;
    function newMathQuestion() {
      operation = Math.random() < 0.5 ? "+" : "−";
      a = Math.floor(Math.random() * 20) + 1;
      b = Math.floor(Math.random() * 10) + 1;
      if (operation === "−" && b > a) [a, b] = [b, a];
      quizAnswer = operation === "+" ? a + b : a - b;
      overlay.querySelector("#num-question").textContent = `${a} ${operation} ${b} = ?`;
      overlay.querySelector("#num-answer").value = "";
      overlay.querySelector("#num-feedback").textContent = "";
    }
    newMathQuestion();

    overlay.querySelector("#num-check").onclick = () => {
      const value = overlay.querySelector("#num-answer").value;
      const feedback = overlay.querySelector("#num-feedback");
      if (value === "") {
        feedback.textContent = "Please enter an answer.";
      } else if (Number(value) === quizAnswer) {
        feedback.textContent = "🎉 Correct! Well done!";
        speak("Correct. Well done!");
      } else {
        feedback.textContent = "Not quite. Try again!";
      }
    };
    overlay.querySelector("#num-new-question").onclick = newMathQuestion;

    let x = 7, y = 4, score = 0;
    function newCompare() {
      x = Math.floor(Math.random() * 20) + 1;
      y = Math.floor(Math.random() * 20) + 1;
      overlay.querySelector("#num-compare-question").textContent = `${x}  ?  ${y}`;
      overlay.querySelector("#num-compare-feedback").textContent = "";
    }
    newCompare();
    overlay.querySelectorAll("[data-sign]").forEach(button => {
      button.onclick = () => {
        const correct = x > y ? ">" : x < y ? "<" : "=";
        overlay.querySelector("#num-compare-feedback").textContent =
          button.dataset.sign === correct ? "✅ Correct!" : "Try again!";
        if (button.dataset.sign === correct) newCompare();
      };
    });

    let quizScore = 0, expected = 0;
    function newQuiz() {
      const n = Math.floor(Math.random() * 98) + 1;
      const before = Math.random() < 0.5;
      expected = before ? n - 1 : n + 1;
      overlay.querySelector("#num-quiz-question").textContent =
        `What number comes ${before ? "before" : "after"} ${n}?`;
      const choices = new Set([expected]);
      while (choices.size < 4) choices.add(Math.max(1, Math.min(100, expected + Math.floor(Math.random() * 11) - 5)));
      const options = [...choices].sort(() => Math.random() - 0.5);
      const box = overlay.querySelector("#num-quiz-options");
      box.innerHTML = "";
      options.forEach(v => {
        const button = document.createElement("button");
        button.textContent = v;
        button.onclick = () => {
          const feedback = overlay.querySelector("#num-quiz-feedback");
          if (v === expected) {
            feedback.textContent = "🌟 Correct! Great job!";
            quizScore++;
            overlay.querySelector("#num-score").textContent = "Score: " + quizScore;
          } else {
            feedback.textContent = "Try again!";
          }
        };
        box.appendChild(button);
      });
      overlay.querySelector("#num-quiz-feedback").textContent = "";
    }
    overlay.querySelector("#num-quiz-next").onclick = newQuiz;
    newQuiz();

    selectNumber(1);
  }

  function addLauncher() {
    if (document.getElementById("numbers-upgrade-launcher")) return;
    const button = document.createElement("button");
    button.id = "numbers-upgrade-launcher";
    button.type = "button";
    button.textContent = "🔢 Numbers & Maths";
    button.addEventListener("click", openNumbers);
    document.body.appendChild(button);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addLauncher);
  } else {
    addLauncher();
  }
})();
