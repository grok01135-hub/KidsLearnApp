/* Screens, part 1: home, ABC, Say It (pronunciation), 123, and the shared quiz runner. */
"use strict";

const LETTER_NAMES = { A: "ay", B: "bee", C: "see", D: "dee", E: "ee", F: "eff", G: "jee", H: "aitch", I: "eye", J: "jay",
  K: "kay", L: "ell", M: "em", N: "en", O: "oh", P: "pee", Q: "cue", R: "are", S: "ess", T: "tee", U: "you", V: "vee",
  W: "double you", X: "ex", Y: "why", Z: "zee" };
const COLORS = ["#ff6b6b", "#ff9f43", "#feca57", "#1dd1a1", "#48dbfb", "#54a0ff", "#a29bfe", "#ff78c4"];
const col = i => COLORS[i % COLORS.length];

function tabs(items, active, onPick) {
  return h("div", { class: "tabs" }, items.map((t, i) =>
    h("button", { class: "tab" + (i === active ? " on" : ""), onclick: () => onPick(i) }, t)));
}
function stage(...kids) { return h("div", { class: "stage" }, kids); }
function iconBtn(label, fn, cls) { return h("button", { class: "btn " + (cls || ""), onclick: fn }, label); }

/* A round-based quiz.  make(round) -> { prompt, say:[...], visual?:node, options:[{node|label, correct}], layout? } */
function runQuiz(ctx, root, cfg) {
  let round = 0, score = 0, tried = false, locked = false, cur = null;
  const total = cfg.rounds || 8;
  function finish() {
    const pct = score / total, stars = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0;
    if (stars) { App.addStars(stars); confetti(stars * 40); Snd.fx("win"); }
    const best = store.data.best[cfg.key] || 0;
    if (score > best) { store.data.best[cfg.key] = score; store.save(); }
    root.innerHTML = "";
    root.appendChild(stage(
      h("div", { class: "result" },
        h("div", { class: "result-stars" }, stars ? "⭐".repeat(stars) : "💪"),
        h("h2", {}, stars === 3 ? "Superstar!" : stars ? "Well done!" : "Keep practicing!"),
        h("p", {}, score + " out of " + total + " on the first try"),
        h("p", { class: "muted" }, "Best: " + Math.max(best, score) + " / " + total)),
      h("div", { class: "row" }, iconBtn("🔁 Play again", () => runQuiz(ctx, root, cfg), "big"),
        iconBtn("⬅ Back", cfg.onExit, "big alt"))));
    Speech.say(stars === 3 ? "Superstar! You got " + score + " out of " + total : stars ? "Well done!" : "Good try! Let's practice more.");
  }
  function show() {
    cur = cfg.make(round); tried = false; locked = false;
    root.innerHTML = "";
    const dots = h("div", { class: "dots" }, Array.from({ length: total }, (_, i) =>
      h("i", { class: i < round ? "done" : i === round ? "now" : "" })));
    const opts = h("div", { class: "options " + (cur.layout || "") }, cur.options.map(o => {
      const b = h("button", { class: "opt", onclick: () => pickOpt(b, o) }, o.node || o.label);
      return b;
    }));
    root.appendChild(stage(dots, cur.visual || null, h("h2", { class: "prompt" }, cur.prompt),
      iconBtn("🔊 Hear again", () => sayAll(cur.say), "alt"), opts));
    sayAll(cur.say);
  }
  function pickOpt(btn, o) {
    if (locked) return;
    if (o.correct) {
      locked = true; if (!tried) score++;
      btn.classList.add("right"); Snd.fx("ok"); Speech.say(pick(["Yes!", "Great job!", "Correct!", "You got it!", "Awesome!"]));
      ctx.later(() => { round++; if (round >= total) finish(); else show(); }, 1100);
    } else {
      tried = true; btn.classList.add("wrong"); Snd.fx("no"); Speech.say("Try again!");
      ctx.later(() => btn.classList.remove("wrong"), 600);
    }
  }
  show();
}

/* ---------- home ---------- */
Screens.home = (root, ctx) => {
  ctx.title("KidsLearnApp");
  const tiles = [["world", "🌈", "Explore", "#ff6b6b"], ["abc", "🔤", "ABC & Phonics", "#ff9f43"], ["numbers", "🔢", "123 & Counting", "#1dd1a1"],
    ["songs", "🎵", "Rhymes & Songs", "#ff78c4"], ["say", "🗣️", "Say It", "#54a0ff"], ["shapes", "🔷", "Shapes", "#a29bfe"],
    ["math", "➕", "Math", "#feca57"], ["show", "🎬", "Play & Learn", "#48dbfb"]];
  const lion = h("button", { class: "mascot", onclick: () => {
    lion.classList.remove("hop"); void lion.offsetWidth; lion.classList.add("hop");
    sayAll(["Roar! Hi friend!", "Let's learn and play together!"]);
  } }, h("span", { class: "lion" }, "🦁"), h("span", { class: "bubble" }, "Hi! Let's learn and play!"));
  root.appendChild(stage(lion, h("div", { class: "home-grid" }, tiles.map((t, i) =>
    h("button", { class: "home-tile", style: { background: t[3], animationDelay: (i * 60) + "ms" },
      onclick: () => { Snd.fx("tap"); App.go(t[0]); } },
      h("span", { class: "home-emoji" }, t[1]), h("span", { class: "home-label" }, t[2]))))));
  if (!Screens.home.greeted) { Screens.home.greeted = true; ctx.later(() => Speech.say("Hi! Let's learn and play!"), 700); }
};

/* ---------- ABC ---------- */
Screens.abc = (root, ctx, p) => {
  ctx.title("ABC");
  let autoplay = false;
  const hear = async i => {
    const L = LETTERS[i][0], w = LETTERS[i][3][0];
    return sayAll([LETTER_NAMES[L], { t: L + " is for " + w }]);
  };
  function grid() {
    root.innerHTML = "";
    const cells = LETTERS.map((l, i) => h("button", { class: "letter-tile", style: { background: col(i) },
      onclick: () => { Snd.fx("tap"); detail(i); } }, l[0] + l[0].toLowerCase()));
    const playBtn = iconBtn("▶ Play A to Z", async () => {
      if (autoplay) { autoplay = false; Speech.stop(); playBtn.textContent = "▶ Play A to Z"; return; }
      autoplay = true; playBtn.textContent = "⏹ Stop";
      for (let i = 0; i < 26 && autoplay && !ctx.dead; i++) {
        cells[i].classList.add("glow"); cells[i].scrollIntoView({ block: "center", behavior: "smooth" });
        const ok = await hear(i); cells[i].classList.remove("glow");
        if (!ok) break; await sleep(250);
      }
      autoplay = false; if (!ctx.dead) playBtn.textContent = "▶ Play A to Z";
    }, "big");
    root.appendChild(stage(h("p", { class: "hint" }, "Tap a letter to learn it!"), playBtn, h("div", { class: "letter-grid" }, cells)));
    ctx.onLeave(() => { autoplay = false; });
  }
  function detail(i) {
    let mode = "card", upper = true;
    const L = LETTERS[i][0], w1 = LETTERS[i][3], w2 = LETTERS[i][4];
    const body = h("div", { class: "pane" });
    const render = () => { body.innerHTML = ""; if (mode === "card") card(); else tracing(); };
    const card = () => {
      body.appendChild(h("div", { class: "letter-card", style: { background: col(i) } },
        h("div", { class: "big-letter" }, L + L.toLowerCase()),
        h("div", { class: "pics" }, [w1, w2].map((w, k) =>
          h("button", { class: "pic", onclick: () => { Snd.fx("tap"); Speech.say(k === 0 ? L + " is for " + w[0] : w[0]); } },
            h("span", { class: "emoji " + (k === 0 ? "bounce" : "") }, w[1]), h("b", {}, w[0]))))));
    };
    const tracing = () => {
      const tb = traceBox(upper ? L : L.toLowerCase());
      body.appendChild(h("div", { class: "trace-wrap" }, tb.el, h("div", { class: "row" },
        iconBtn("Aa", () => { upper = !upper; render(); }, "alt"),
        iconBtn("🧽 Clear", () => tb.clear(), "alt"),
        iconBtn("✅ Done", () => {
          if (tb.length() > 150) { App.addStars(1); confetti(60); Snd.fx("win"); Speech.say("Great writing!"); ctx.later(() => { mode = "card"; render(); }, 1200); }
          else Speech.say("Trace the dotted letter with your finger.");
        }, "go"))));
    };
    root.innerHTML = "";
    root.appendChild(stage(body, h("div", { class: "row" },
      iconBtn("⬅", () => detail((i + 25) % 26)), iconBtn("🔊", () => hear(i), "big go"),
      iconBtn(mode === "card" ? "✍️" : "🔤", function () { mode = mode === "card" ? "trace" : "card"; this.textContent = mode === "card" ? "✍️" : "🔤"; render(); }),
      iconBtn("➡", () => detail((i + 1) % 26))),
      iconBtn("All letters", grid, "alt small")));
    render();
    ctx.later(() => hear(i), 350);
  }
  if (p.i != null) detail(p.i); else grid();
};

/* ---------- Say It: alphabet pronunciation ---------- */
Screens.say = (root, ctx) => {
  ctx.title("Say It");
  let tabIdx = 0;
  function frame(content) {
    root.innerHTML = "";
    root.appendChild(stage(tabs(["Learn sounds", "Listen & pick"], tabIdx, i => { tabIdx = i; i ? quiz() : grid(); }), content));
  }
  function grid() {
    tabIdx = 0;
    frame(h("div", {}, h("p", { class: "hint" }, "Pick a letter and practice saying it!"),
      h("div", { class: "letter-grid" }, LETTERS.map((l, i) => h("button", { class: "letter-tile", style: { background: col(i) },
        onclick: () => { Snd.fx("tap"); detail(i); } }, l[0])))));
  }
  function detail(i) {
    const [L, snd, tip, w1, w2] = LETTERS[i];
    const name = () => Speech.sayOrClip("letters/" + L.toLowerCase(), LETTER_NAMES[L]);
    const sound = () => Speech.sayOrClip("phonics/" + L.toLowerCase(), snd);
    const bar = h("div", { class: "timer" }, h("i", {}));
    const practice = async () => {
      const ok = await sayAll(["Listen.", { t: LETTER_NAMES[L] }, 250, { t: snd, rate: 0.7 }, 250, { t: w1[0], rate: 0.8 }]);
      if (!ok || ctx.dead) return;
      await Speech.say("Now you try!");
      bar.classList.remove("run"); void bar.offsetWidth; bar.classList.add("run");
      await sleep(3600);
      if (ctx.dead) return;
      bar.classList.remove("run");
      App.addStars(1); Snd.fx("ok"); Speech.say("Great job!");
    };
    root.innerHTML = "";
    root.appendChild(stage(
      h("div", { class: "say-card", style: { background: col(i) } },
        h("div", { class: "big-letter" }, L + L.toLowerCase()),
        h("div", { class: "say-row" },
          iconBtn("🔊 Name: " + LETTER_NAMES[L], name, "light"),
          iconBtn("🗣️ Sound: " + snd, sound, "light"),
          iconBtn("🐢 Slow", () => sayAll([{ t: LETTER_NAMES[L], rate: 0.55 }, 300, { t: snd, rate: 0.55 }]), "light"))),
      h("div", { class: "tip" }, h("span", {}, "👄"), h("p", {}, tip)),
      h("div", { class: "pics wide" }, [w1, w2].map(w => h("button", { class: "pic", onclick: () => { Snd.fx("tap"); Speech.say(w[0], { rate: 0.8 }); } },
        h("span", { class: "emoji" }, w[1]), h("b", {}, w[0])))),
      iconBtn("🎤 Say it with me!", practice, "big go"), bar,
      h("div", { class: "row" }, iconBtn("⬅", () => detail((i + 25) % 26)), iconBtn("All letters", grid, "alt"), iconBtn("➡", () => detail((i + 1) % 26)))));
    ctx.later(name, 300);
  }
  function quiz() {
    tabIdx = 1;
    const body = h("div", {});
    frame(body);
    runQuiz(ctx, body, { key: "say", rounds: 8, onExit: grid, make: () => {
      const i = rand(26), others = shuffle(LETTERS.map((_, k) => k).filter(k => k !== i)).slice(0, 3);
      const useSound = Math.random() < 0.5 && LETTERS[i][0] !== "K" && LETTERS[i][0] !== "C";
      const L = LETTERS[i][0];
      return {
        prompt: useSound ? "Which letter makes this sound?" : "Which letter is it?",
        say: useSound ? ["Which letter makes the sound", { t: LETTERS[i][1], rate: 0.7 }] : ["Which letter is it?", LETTER_NAMES[L]],
        layout: "four", options: shuffle([i].concat(others)).map(k => ({ label: LETTERS[k][0], correct: k === i })),
      };
    } });
  }
  grid();
};

/* ---------- 123 ---------- */
Screens.numbers = (root, ctx) => {
  ctx.title("123");
  let tabIdx = 0, run = 0;
  const hdr = () => tabs(["1 – 10", "11 – 20", "Up to 100"], tabIdx, i => { tabIdx = i; i === 2 ? chart() : grid(); });
  function grid() {
    run++;
    const start = tabIdx === 0 ? 1 : 11;
    root.innerHTML = "";
    root.appendChild(stage(hdr(), h("p", { class: "hint" }, "Tap a number to count!"),
      h("div", { class: "num-grid" }, Array.from({ length: 10 }, (_, k) => {
        const n = start + k;
        return h("button", { class: "num-tile", style: { background: col(n) }, onclick: () => { Snd.fx("tap"); detail(n); } }, n);
      }))));
  }
  function detail(n) {
    const my = ++run; let tracing = false;
    const emoji = OBJECTS[n % OBJECTS.length];
    const things = Array.from({ length: n }, (_, k) => h("span", { class: "thing", style: { animationDelay: (k * 70) + "ms" } }, emoji));
    const objs = h("div", { class: "objects" }, things);
    const body = h("div", { class: "pane" });
    const count = async () => {
      things.forEach(t => t.classList.remove("hl"));
      let ok = await Speech.say(numberWord(n));
      for (let k = 0; ok && k < n && my === run && !ctx.dead; k++) {
        things[k].classList.add("hl"); ok = await Speech.say(numberWord(k + 1), { rate: 1.1 });
      }
      if (ok && my === run && !ctx.dead) Speech.say(n + "!");
    };
    const render = () => {
      body.innerHTML = "";
      if (!tracing) {
        body.appendChild(h("div", { class: "num-card", style: { background: col(n) } },
          h("div", { class: "big-num" }, n), h("div", { class: "num-word" }, numberWord(n))));
        body.appendChild(objs);
      } else {
        const tb = traceBox(String(n), n > 9 ? 300 : 440);
        body.appendChild(h("div", { class: "trace-wrap" }, tb.el, h("div", { class: "row" },
          iconBtn("🧽 Clear", () => tb.clear(), "alt"),
          iconBtn("✅ Done", () => {
            if (tb.length() > 120) { App.addStars(1); confetti(60); Snd.fx("win"); Speech.say("Great writing!"); ctx.later(() => { tracing = false; render(); }, 1200); }
            else Speech.say("Trace the dotted number with your finger.");
          }, "go"))));
      }
    };
    root.innerHTML = "";
    root.appendChild(stage(body, h("div", { class: "row" },
      iconBtn("⬅", () => detail(n === 1 ? 20 : n - 1)), iconBtn("🔊", count, "big go"),
      iconBtn("✍️", function () { tracing = !tracing; this.textContent = tracing ? "🔢" : "✍️"; render(); }),
      iconBtn("➡", () => detail(n === 20 ? 1 : n + 1))), iconBtn("All numbers", grid, "alt small")));
    render(); ctx.later(count, 350);
  }
  function chart() {
    const my = ++run; let skip = 1;
    const cells = Array.from({ length: 100 }, (_, k) => {
      const n = k + 1;
      return h("button", { class: "hundred", style: { background: col(Math.floor(k / 10)) }, onclick: () => { Snd.fx("tap"); Speech.say(numberWord(n)); } }, n);
    });
    let counting = false;
    const go = h("button", { class: "btn big go", onclick: async () => {
      if (counting) { counting = false; Speech.stop(); go.textContent = "▶ Count"; cells.forEach(c => c.classList.remove("dim", "glow")); return; }
      counting = true; go.textContent = "⏹ Stop";
      cells.forEach((c, k) => c.classList.toggle("dim", (k + 1) % skip !== 0));
      for (let n = skip; n <= 100 && counting && my === run && !ctx.dead; n += skip) {
        const c = cells[n - 1]; c.classList.add("glow"); c.scrollIntoView({ block: "center", behavior: "smooth" });
        const ok = await Speech.say(numberWord(n), { rate: 1.15 }); c.classList.remove("glow");
        if (!ok) break;
      }
      counting = false; if (!ctx.dead) { go.textContent = "▶ Count"; cells.forEach(c => c.classList.remove("dim")); }
    } }, "▶ Count");
    const skips = h("div", { class: "tabs small" }, [1, 2, 5, 10].map(s => h("button", {
      class: "tab" + (s === 1 ? " on" : ""), onclick: function () {
        skip = s; [...skips.children].forEach(b => b.classList.remove("on")); this.classList.add("on");
      } }, s === 1 ? "by 1s" : "by " + s + "s")));
    root.innerHTML = "";
    root.appendChild(stage(hdr(), skips, go, h("div", { class: "hundred-grid" }, cells)));
    ctx.onLeave(() => { counting = false; });
  }
  grid();
};
