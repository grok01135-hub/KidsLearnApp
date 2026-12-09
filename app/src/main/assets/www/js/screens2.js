/* Screens, part 2: shapes, math, songs and the animated Fun Show. */
"use strict";

/* SHAPES entries are [name, sides, corners, sentence, svg, examples] */
function shapeNode(i, color, cls) {
  return h("div", { class: "shape " + (cls || ""), style: { color: color }, html:
    '<svg viewBox="0 0 100 100" fill="currentColor" stroke="rgba(0,0,0,.18)" stroke-width="2.5" stroke-linejoin="round">' + SHAPES[i][4] + "</svg>" });
}

/* ---------- Shapes ---------- */
Screens.shapes = (root, ctx) => {
  ctx.title("Shapes");
  let tabIdx = 0;
  const hdr = () => tabs(["Learn", "Find the shape"], tabIdx, i => { tabIdx = i; i ? game() : grid(); });
  function grid() {
    tabIdx = 0; root.innerHTML = "";
    root.appendChild(stage(hdr(), h("p", { class: "hint" }, "Tap a shape!"),
      h("div", { class: "shape-grid" }, SHAPES.map((s, i) => h("button", { class: "shape-tile", onclick: () => { Snd.fx("tap"); detail(i); } },
        shapeNode(i, col(i + 3)), h("b", {}, s[0]))))));
  }
  function detail(i) {
    const s = SHAPES[i]; let c = i + 3, anim = 0;
    const anims = ["bounce", "spin", "pulse", "wobble"];
    const holder = h("div", { class: "big-shape" });
    const draw = () => { holder.innerHTML = ""; holder.appendChild(shapeNode(i, col(c), anims[anim % anims.length])); };
    const hear = () => sayAll([s[0], { t: s[3] }]);
    draw();
    const facts = h("div", { class: "facts" },
      h("span", {}, "Sides: " + (s[1] || (s[0] === "Circle" || s[0] === "Oval" || s[0] === "Heart" ? "curvy" : 0))),
      h("span", {}, "Corners: " + s[2]),
      h("span", {}, "Looks like: " + s[5].join(" ")));
    root.innerHTML = "";
    root.appendChild(stage(h("h2", { class: "shape-name" }, s[0]),
      h("button", { class: "shape-stage", onclick: () => { anim++; c++; Snd.fx("pop"); draw(); Speech.say(s[0]); } }, holder),
      h("p", { class: "caption" }, s[3]), facts,
      h("div", { class: "row" }, iconBtn("⬅", () => detail((i + 9) % 10)), iconBtn("🔊", hear, "big go"),
        iconBtn("🎨", () => { c++; draw(); }), iconBtn("➡", () => detail((i + 1) % 10))),
      iconBtn("All shapes", grid, "alt small")));
    ctx.later(hear, 350);
  }
  function game() {
    tabIdx = 1;
    const body = h("div", {});
    root.innerHTML = ""; root.appendChild(stage(hdr(), body));
    runQuiz(ctx, body, { key: "shapes", rounds: 8, onExit: grid, make: () => {
      const i = rand(10), others = shuffle(SHAPES.map((_, k) => k).filter(k => k !== i && SHAPES[k][0] !== SHAPES[i][0])).slice(0, 3);
      const byName = Math.random() < 0.6;
      const emoji = pick(SHAPES[i][5]);
      return {
        prompt: byName ? "Tap the " + SHAPES[i][0] + "!" : "Which shape is like this?",
        say: byName ? ["Can you find the " + SHAPES[i][0] + "?"] : ["Which shape is like this " + emoji + " ?"],
        visual: byName ? null : h("div", { class: "emoji-big" }, emoji),
        layout: "four", options: shuffle([i].concat(others)).map(k => ({ node: shapeNode(k, col(k + 3)), correct: k === i })),
      };
    } });
  }
  grid();
};

/* ---------- Math ---------- */
function group(n, emoji, big) {
  return h("div", { class: "grp" + (big ? " big" : "") }, Array.from({ length: n }, (_, k) =>
    h("span", { class: "thing", style: { animationDelay: (k * 40) + "ms" } }, emoji)));
}
function numberOptions(ans, max) {
  const set = new Set([ans]);
  let guard = 0;
  while (set.size < 4 && guard++ < 60) {
    const v = ans + pick([-3, -2, -1, 1, 2, 3, 4]);
    if (v >= 0 && v <= max) set.add(v);
  }
  for (let v = 0; set.size < 4; v++) set.add(v);
  return shuffle([...set]).map(v => ({ label: String(v), correct: v === ans }));
}
const MATH_MODES = [["add", "➕", "Add"], ["sub", "➖", "Take away"], ["mul", "✖️", "Times"], ["count", "🔢", "Count"], ["cmp", "⚖️", "More or less"]];
function mathQuestion(mode, lvl) {
  const e = pick(OBJECTS), e2 = pick(OBJECTS.filter(x => x !== e));
  if (mode === "add") {
    const mx = [5, 10, 20][lvl], a = 1 + rand(mx - 1), b = 1 + rand(mx - a);
    return { prompt: a + " + " + b + " = ?", say: [a + " plus " + b + ". What is the answer?"], layout: "four",
      visual: lvl < 2 ? h("div", { class: "eq" }, group(a, e), h("b", {}, "+"), group(b, e)) : null, options: numberOptions(a + b, mx) };
  }
  if (mode === "sub") {
    const mx = [5, 10, 20][lvl], a = 2 + rand(mx - 1), b = 1 + rand(a - 1);
    return { prompt: a + " − " + b + " = ?", say: [a + " take away " + b + ". What is left?"], layout: "four",
      visual: lvl < 2 ? h("div", { class: "eq" }, group(a, e), h("b", {}, "−" + b)) : null, options: numberOptions(a - b, mx) };
  }
  if (mode === "mul") {
    const a = [2, 2 + rand(4), 2 + rand(9)][lvl], b = 1 + rand(lvl === 0 ? 5 : 10);
    return { prompt: a + " × " + b + " = ?", say: [a + " times " + b + ". What is the answer?"], layout: "four",
      visual: lvl === 0 ? h("div", { class: "eq" }, Array.from({ length: a }, () => group(b, e))) : null, options: numberOptions(a * b, 100) };
  }
  if (mode === "count") {
    const n = 1 + rand([5, 10, 20][lvl]);
    return { prompt: "How many?", say: ["Count the " + "things. How many are there?"], layout: "four", visual: group(n, e, true), options: numberOptions(n, 20) };
  }
  const a = 1 + rand([5, 10, 15][lvl]); let b = 1 + rand([5, 10, 15][lvl]);
  if (a === b) b = a + 1;
  const more = Math.random() < 0.5;
  return { prompt: more ? "Which has MORE?" : "Which has FEWER?", say: [more ? "Which group has more?" : "Which group has fewer?"],
    layout: "two", options: [[a, e], [b, e2]].map(g => ({ node: group(g[0], g[1]), correct: more ? g[0] > (g[0] === a ? b : a) : g[0] < (g[0] === a ? b : a) })) };
}
Screens.math = (root, ctx) => {
  ctx.title("Math");
  let lvl = 0;
  function menu() {
    root.innerHTML = "";
    root.appendChild(stage(h("p", { class: "hint" }, "Pick a game and how hard it is!"),
      tabs(["Easy", "Medium", "Hard"], lvl, i => { lvl = i; menu(); }),
      h("div", { class: "math-grid" }, MATH_MODES.map((m, i) => h("button", { class: "math-tile", style: { background: col(i + 1) },
        onclick: () => { Snd.fx("tap"); play(m); } }, h("span", { class: "home-emoji" }, m[1]), h("b", {}, m[2]),
        h("small", {}, "Best " + (store.data.best["math-" + m[0] + lvl] || 0) + "/10"))))));
  }
  function play(m) {
    root.innerHTML = "";
    const body = h("div", {}); root.appendChild(stage(body));
    runQuiz(ctx, body, { key: "math-" + m[0] + lvl, rounds: 10, onExit: menu, make: () => mathQuestion(m[0], lvl) });
  }
  menu();
};

/* ---------- Songs ---------- */
Screens.songs = (root, ctx) => {
  ctx.title("Songs");
  root.appendChild(stage(h("p", { class: "hint" }, "Sing along!"),
    h("div", { class: "song-list" }, SONGS.map(s => h("button", { class: "song-card", style: { background: s.color },
      onclick: () => { Snd.fx("tap"); App.go("song", { id: s.id }); } }, h("span", { class: "home-emoji" }, s.emoji), h("b", {}, s.title))))));
};
Screens.song = (root, ctx, p) => {
  const song = SONGS.find(s => s.id === p.id);
  ctx.title(song.title);
  let tempo = 1, loop = false, playing = false, reading = false;
  const mascot = h("div", { class: "song-mascot" }, song.emoji);
  const lineEls = [], sylEls = [];
  const lyrics = h("div", { class: "lyrics" }, song.lines.map((ln, li) => {
    sylEls[li] = [];
    const el = h("div", { class: "lyric-line" }, ln.l.map((nt, si) => {
      const sp = h("span", { class: "syl" }, nt.t + (nt.join ? "" : " ")); sylEls[li].push(sp); return sp;
    }));
    lineEls.push(el); return el;
  }));
  const clearMarks = () => { lineEls.forEach(l => l.classList.remove("cur")); sylEls.forEach(r => r.forEach(s => s.classList.remove("on"))); };
  const playBtn = iconBtn("▶ Sing", () => toggle(), "big go");
  const tempoBtn = iconBtn("🐇 Normal", () => {
    tempo = tempo === 1 ? 0.7 : tempo === 0.7 ? 1.3 : 1;
    tempoBtn.textContent = tempo === 1 ? "🐇 Normal" : tempo < 1 ? "🐢 Slow" : "🚀 Fast";
  }, "alt");
  const loopBtn = iconBtn("🔁 Off", () => { loop = !loop; loopBtn.textContent = loop ? "🔁 On" : "🔁 Off"; loopBtn.classList.toggle("on", loop); }, "alt");
  const stopAll = () => { playing = false; reading = false; Music.stop(); Speech.stop(); clearMarks(); playBtn.textContent = "▶ Sing"; };
  function toggle() {
    if (playing) { stopAll(); return; }
    stopAll(); playing = true; playBtn.textContent = "⏹ Stop";
    Music.play(song, tempo, (li, si, dur) => {
      clearMarks(); lineEls[li].classList.add("cur"); sylEls[li][si].classList.add("on");
      lineEls[li].scrollIntoView({ block: "center", behavior: "smooth" });
      mascot.style.animation = "none"; void mascot.offsetWidth; mascot.style.animation = "";
      const e = song.lines[li].e; mascot.textContent = e || song.emoji;
    }, () => {
      clearMarks(); playing = false; playBtn.textContent = "▶ Sing";
      if (ctx.dead) return;
      App.addStars(1); confetti(50); Snd.fx("win");
      if (loop) ctx.later(toggle, 900);
    });
  }
  async function readAlong() {
    stopAll(); reading = true;
    for (let li = 0; li < song.lines.length && reading && !ctx.dead; li++) {
      clearMarks(); lineEls[li].classList.add("cur"); lineEls[li].scrollIntoView({ block: "center", behavior: "smooth" });
      const text = song.lines[li].l.map(n => n.t + (n.join ? "" : " ")).join("").trim();
      const ok = await Speech.say(text, { rate: 0.85 });
      if (!ok) break;
    }
    clearMarks(); reading = false;
  }
  root.appendChild(stage(mascot, lyrics, h("div", { class: "row wrap" }, playBtn, iconBtn("🗣️ Read along", readAlong, "alt"), tempoBtn, loopBtn)));
  ctx.onLeave(stopAll);
};

/* ---------- Fun Show ---------- */
Screens.show = (root, ctx) => {
  ctx.title("Fun Show");
  const scenes = [["train", "🚂", "ABC Train", "#ff6b6b"], ["fish", "🐠", "Count the Fish", "#48dbfb"],
    ["dance", "💃", "Dancing Shapes", "#a29bfe"], ["balloons", "🎈", "Pop the Balloons", "#ff9f43"]];
  root.appendChild(stage(h("p", { class: "hint" }, "Watch, tap and play!"),
    h("div", { class: "song-list" }, scenes.map(s => h("button", { class: "song-card", style: { background: s[3] },
      onclick: () => { Snd.fx("tap"); App.go("scene", { id: s[0] }); } }, h("span", { class: "home-emoji" }, s[1]), h("b", {}, s[2]))))));
};

Screens.scene = (root, ctx, p) => {
  const S = { train, fish, dance, balloons }[p.id];
  S(root, ctx);
};

function train(root, ctx) {
  ctx.title("ABC Train");
  const cars = LETTERS.map((l, i) => {
    const car = h("button", { class: "car", style: { background: col(i) }, onclick: () => {
      Snd.fx("tap"); track.classList.add("paused"); car.classList.add("hop");
      ctx.later(() => car.classList.remove("hop"), 700);
      ctx.later(() => track.classList.remove("paused"), 4200);
      sayAll([LETTER_NAMES[l[0]], l[0] + " is for " + l[3][0]]);
    } }, h("span", { class: "car-letter" }, l[0]), h("span", { class: "car-pic" }, l[3][1]),
      h("span", { class: "wheels" }, h("i", {}), h("i", {})));
    return car;
  });
  const track = h("div", { class: "train" }, h("div", { class: "engine" }, "🚂"), cars);
  root.appendChild(stage(h("p", { class: "hint" }, "Tap a car to hear its letter!"),
    h("div", { class: "scene sky" }, h("div", { class: "sun" }, "☀️"), h("div", { class: "cloud c1" }, "☁️"), h("div", { class: "cloud c2" }, "☁️"),
      h("div", { class: "rail" }, track))));
}

function fish(root, ctx) {
  ctx.title("Count the Fish");
  let target = 0, counted = 0;
  const msg = h("h2", { class: "prompt" });
  const tank = h("div", { class: "scene sea" });
  function round() {
    tank.innerHTML = ""; counted = 0; target = 3 + rand(8);
    msg.textContent = "Tap every fish to count!";
    for (let k = 0; k < target; k++) {
      const f = h("button", { class: "fish", style: { top: (6 + rand(72)) + "%", animationDuration: (7 + rand(7)) + "s", animationDelay: "-" + rand(9) + "s" },
        onclick: () => {
          if (f.classList.contains("counted")) return;
          f.classList.add("counted"); counted++; Snd.fx("pop");
          f.textContent = "✅"; Speech.say(numberWord(counted));
          if (counted === target) {
            msg.textContent = target + " fish!";
            ctx.later(() => { Speech.say("There are " + numberWord(target) + " fish! Great counting!"); App.addStars(1); confetti(70); Snd.fx("win"); }, 700);
            ctx.later(round, 4500);
          }
        } }, pick(["🐠", "🐟", "🐡"]));
      tank.appendChild(f);
    }
    ctx.later(() => Speech.say("How many fish can you count?"), 300);
  }
  root.appendChild(stage(msg, tank, iconBtn("🔄 New fish", round, "alt")));
  round();
}

function dance(root, ctx) {
  ctx.title("Dancing Shapes");
  let beat = false, timer = null, step = 0;
  const floor = h("div", { class: "scene stage-floor" }, [0, 3, 5, 7, 9].map((i, k) =>
    h("button", { class: "dancer", style: { animationDelay: (k * 120) + "ms" }, onclick: () => { Snd.fx("pop"); Speech.say(SHAPES[i][0]); } },
      shapeNode(i, col(i + 2)), h("b", {}, SHAPES[i][0]))));
  const btn = iconBtn("🥁 Start the beat", () => {
    beat = !beat; btn.textContent = beat ? "⏹ Stop the beat" : "🥁 Start the beat"; floor.classList.toggle("party", beat);
    if (beat) {
      Snd.init();
      timer = setInterval(() => {
        const t = Snd.ctx.currentTime; if (step % 2 === 0) Snd.kick(t); Snd.hat(t + 0.25);
        if (step % 4 === 3) Snd.tone(Snd.freq(pick(["C5", "E5", "G5", "A4"])), 0.4, { bell: true, vol: 0.3 });
        step++;
      }, 500);
    } else clearInterval(timer);
  }, "big go");
  ctx.onLeave(() => clearInterval(timer));
  root.appendChild(stage(h("p", { class: "hint" }, "Tap a shape to hear its name, then start the beat!"), floor, btn));
}

function balloons(root, ctx) {
  ctx.title("Pop the Balloons");
  const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").concat(Array.from({ length: 10 }, (_, i) => String(i + 1)));
  let target = pick(POOL), score = 0;
  const say = () => Speech.say("Pop the " + (/\d/.test(target) ? "number " + numberWord(+target) : "letter " + LETTER_NAMES[target]));
  const msg = h("h2", { class: "prompt" }), sc = h("div", { class: "score" }, "Score: 0");
  const sky = h("div", { class: "scene sky balloon-sky" });
  const setTarget = () => { target = pick(POOL); msg.textContent = "Pop: " + target; say(); };
  function spawn() {
    if (sky.children.length > 9) return;
    const letter = Math.random() < 0.4 ? target : pick(POOL);
    const b = h("button", { class: "balloon", style: { left: (4 + rand(76)) + "%", background: pick(BALLOON_COLORS), animationDuration: (6 + rand(4)) + "s" },
      onclick: () => {
        if (b.dataset.v === target) {
          Snd.fx("pop"); score++; sc.textContent = "Score: " + score; b.remove(); confetti(30);
          if (score % 5 === 0) { App.addStars(1); Snd.fx("win"); Speech.say("Wow! A star for you!"); }
          setTarget();
        } else { Snd.fx("no"); b.classList.add("shake"); ctx.later(() => b.classList.remove("shake"), 500); }
      } }, letter);
    b.dataset.v = letter;
    b.addEventListener("animationend", () => b.remove());
    sky.appendChild(b);
  }
  msg.textContent = "Pop: " + target;
  root.appendChild(stage(msg, sc, sky, iconBtn("🔊 Hear again", say, "alt")));
  for (let k = 0; k < 4; k++) ctx.later(spawn, k * 400);
  ctx.every(spawn, 900);
  ctx.later(say, 400);
}
