(() => {
  "use strict";
  if (window.ABCUpgrade) return;

  const letters = [
    ["Apple","🍎"],["Ball","⚽"],["Cat","🐱"],["Dog","🐶"],
    ["Elephant","🐘"],["Fish","🐟"],["Giraffe","🦒"],["House","🏠"],
    ["Ice cream","🍦"],["Juice","🧃"],["Kite","🪁"],["Lion","🦁"],
    ["Mango","🥭"],["Nest","🪺"],["Orange","🍊"],["Pencil","✏️"],
    ["Queen","👑"],["Rabbit","🐰"],["Sun","☀️"],["Tiger","🐯"],
    ["Umbrella","☂️"],["Van","🚐"],["Whale","🐳"],["Xylophone","🎵"],
    ["Yam","🍠"],["Zebra","🦓"]
  ];

  let current = 0, score = 0, mode = "learn";
  let quizIndex = 0, quizScore = 0, quizItems = [];
  let overlay, content;

  const say = text => {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.8;
    speechSynthesis.speak(utterance);
  };

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const button = (text, action, cls = "") => {
    const b = el("button", "abc-btn " + cls, text);
    b.type = "button";
    b.addEventListener("click", action);
    return b;
  };

  function close() {
    if (overlay) overlay.remove();
    overlay = null;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  }

  function shell() {
    overlay = el("div", "abc-overlay");
    const panel = el("section", "abc-panel");
    const header = el("div", "abc-header");
    header.append(el("h2", "", "🌈 ABC & Phonics"));
    header.append(button("✕", close, "abc-close"));
    content = el("div", "abc-content");
    header.setAttribute("aria-label", "ABC learning");
    panel.append(header, content);
    overlay.append(panel);
    overlay.addEventListener("click", e => {
      if (e.target === overlay) close();
    });
    document.body.append(overlay);
    learn();
  }

  function menu() {
    content.innerHTML = "";
    const intro = el("p", "abc-intro",
      "Let's learn our letters! Tap a letter, listen and practise.");
    content.append(intro);

    const tabs = el("div", "abc-tabs");
    tabs.append(
      button("🔤 Learn A–Z", learn),
      button("🎯 Quiz", quizStart),
      button("👂 Listen", listeningStart)
    );
    content.append(tabs);

    const grid = el("div", "abc-grid");
    letters.forEach((item, i) => {
      const letter = String.fromCharCode(65 + i);
      const b = button(letter + letter.toLowerCase(), () => {
        current = i;
        detail();
      }, "abc-letter");
      b.setAttribute("aria-label", "Letter " + letter);
      grid.append(b);
    });
    content.append(grid);
  }

  function learn() {
    mode = "learn";
    menu();
  }

  function detail() {
    content.innerHTML = "";
    const letter = String.fromCharCode(65 + current);
    const lower = letter.toLowerCase();
    const word = letters[current][0];
    const picture = letters[current][1];

    content.append(el("p", "abc-intro", "Letter " + (current + 1) + " of 26"));

    const card = el("div", "abc-card");
    card.append(
      el("div", "abc-big-letter", letter + " " + lower),
      el("div", "abc-picture", picture),
      el("h2", "", letter + " is for " + word)
    );
    card.append(button("🔊 Hear the letter", () =>
      say(letter + ". " + word), "abc-hear"));
    content.append(card);

    const navigation = el("div", "abc-navigation");
    navigation.append(
      button("⬅ Previous", () => {
        current = (current + 25) % 26;
        detail();
      }),
      button("Next ➡", () => {
        current = (current + 1) % 26;
        detail();
      })
    );
    content.append(navigation);

    const traceTitle = el("h3", "", "✍️ Practise writing " + letter);
    const canvas = el("canvas", "abc-canvas");
    canvas.width = 600;
    canvas.height = 250;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#eeeeee";
    ctx.font = "190px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(letter, 300, 125);
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = "#2463eb";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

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
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });
    canvas.addEventListener("pointerup", () => drawing = false);
    canvas.addEventListener("pointercancel", () => drawing = false);

    content.append(traceTitle, canvas);
    content.append(
      button("🧹 Clear tracing", () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#eeeeee";
        ctx.font = "190px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(letter, 300, 125);
        ctx.strokeStyle = "#2463eb";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
      }, "abc-clear"),
      button("🏠 All letters", learn, "abc-clear")
    );
  }

  function prepareQuiz() {
    quizItems = Array.from({length: 10}, () =>
      Math.floor(Math.random() * 26));
    quizIndex = 0;
    quizScore = 0;
  }

  function quizStart() {
    mode = "quiz";
    prepareQuiz();
    quiz();
  }

  function quiz() {
    content.innerHTML = "";
    if (quizIndex >= quizItems.length) {
      content.append(
        el("h2", "abc-result", "🎉 Well done!"),
        el("p", "abc-intro",
          "You scored " + quizScore + " out of 10.")
      );
      if (quizScore >= 7) {
        score += quizScore;
        content.append(el("p", "abc-result", "⭐ Excellent learning!"));
      }
      content.append(
        button("🔄 Try again", quizStart),
        button("🏠 Back to letters", learn)
      );
      return;
    }

    const answer = quizItems[quizIndex];
    const letter = String.fromCharCode(65 + answer);
    const choices = new Set([answer]);
    while (choices.size < 4) choices.add(Math.floor(Math.random() * 26));
    const options = Array.from(choices).sort(() => Math.random() - 0.5);

    content.append(
      el("p", "abc-intro",
        "Question " + (quizIndex + 1) + " of 10"),
      el("h2", "abc-question",
        "Which letter is " + letters[answer][0] + "?"),
      button("🔊 Listen to the question", () =>
        say("Find the first letter in " + letters[answer][0]))
    );

    const choicesBox = el("div", "abc-choices");
    options.forEach(i => {
      const l = String.fromCharCode(65 + i);
      choicesBox.append(button(l, () => {
        if (i === answer) {
          quizScore++;
          say("Correct! Well done!");
        } else {
          say("Good try. The answer is " + letter);
        }
        quizIndex++;
        setTimeout(quiz, 500);
      }, "abc-choice"));
    });
    content.append(choicesBox);
  }

  function listeningStart() {
    mode = "listen";
    listening();
  }

  function listening() {
    content.innerHTML = "";
    const i = Math.floor(Math.random() * 26);
    const letter = String.fromCharCode(65 + i);
    content.append(
      el("h2", "abc-question", "👂 Listen and choose"),
      el("p", "abc-intro", "Listen carefully. Which letter did you hear?"),
      button("🔊 Play sound", () => say(letter), "abc-hear")
    );
    const choices = new Set([i]);
    while (choices.size < 4) choices.add(Math.floor(Math.random() * 26));
    const box = el("div", "abc-choices");
    Array.from(choices).sort(() => Math.random() - 0.5).forEach(n => {
      const l = String.fromCharCode(65 + n);
      box.append(button(l, () => {
        if (n === i) {
          say("Correct! " + letter);
          score++;
        } else {
          say("Try again. Listen once more.");
        }
        listening();
      }, "abc-choice"));
    });
    content.append(box, button("🏠 All letters", learn));
  }

  function open() {
    if (overlay) return;
    shell();
  }

  function init() {
    if (document.getElementById("abc-upgrade-launcher")) return;
    const launch = button("🔤 ABC & Phonics", open, "abc-launcher");
    launch.id = "abc-upgrade-launcher";
    launch.setAttribute("aria-label", "Open ABC and phonics lessons");
    document.body.append(launch);
  }

  window.ABCUpgrade = { open, close };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
