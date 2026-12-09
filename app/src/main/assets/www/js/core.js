/* Core: DOM helpers, saved progress, speech (Android TTS bridge or browser voice), synthesized sound,
   confetti, finger-tracing canvas and the screen router. Plain script (no modules) so it runs from file://. */
"use strict";

/* Set useClips to true after dropping recorded .mp3 files into audio/ (see audio/README.txt). */
const CONFIG = { useClips: false };

const $ = (s, r) => (r || document).querySelector(s);
function add(parent, c) {
  if (c == null || c === false) return;
  if (Array.isArray(c)) c.forEach(x => add(parent, x));
  else parent.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
}
function h(tag, props) {
  const e = document.createElement(tag);
  props = props || {};
  for (const k in props) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k === "style" && typeof v === "object") Object.assign(e.style, v);
    else if (k === "html") e.innerHTML = v;
    else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (let i = 2; i < arguments.length; i++) add(e, arguments[i]);
  return e;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rand = n => Math.floor(Math.random() * n);
const pick = a => a[rand(a.length)];
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

/* ---------- saved progress (stars, settings) ---------- */
const store = {
  key: "kidslearn.v1",
  data: { stars: 0, sound: true, rate: 0.85, best: {} },
  load() {
    try { const d = JSON.parse(localStorage.getItem(this.key)); if (d) Object.assign(this.data, d); } catch (e) { /* first run */ }
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { /* private mode */ } },
};
store.load();

/* ---------- speech ---------- */
const Speech = {
  nativeOK: typeof window.AndroidTTS !== "undefined",
  _id: 0, _pending: null, _voice: null,
  _finish(ok) {
    const p = this._pending;
    if (!p) return;
    this._pending = null;
    clearTimeout(p.timer);
    p.resolve(ok);
  },
  stop() {
    this._finish(false);
    try {
      if (this.nativeOK) window.AndroidTTS.stop();
      else if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) { /* ignore */ }
    if (this._clip) { try { this._clip.pause(); } catch (e) { /* ignore */ } this._clip = null; }
  },
  _pickVoice() {
    if (this._voice || !window.speechSynthesis) return;
    const vs = window.speechSynthesis.getVoices() || [];
    this._voice = vs.find(v => /en[-_]US/i.test(v.lang) && /female|samantha|google|zira|aria/i.test(v.name)) ||
      vs.find(v => /^en/i.test(v.lang)) || null;
  },
  /* resolves true when finished, false when interrupted by another sound or by leaving the screen */
  say(text, o) {
    o = o || {};
    this._finish(false);
    if (!store.data.sound) return sleep(250 + text.length * 30).then(() => true);
    const rate = Math.max(0.3, Math.min(1.6, (o.rate || 1) * store.data.rate));
    const pitch = o.pitch || 1.15;
    return new Promise(resolve => {
      const id = ++this._id;
      const timer = setTimeout(() => { if (this._pending && this._pending.id === id) this._finish(true); },
        2500 + (text.length * 190) / rate);
      this._pending = { id, resolve, timer };
      try {
        if (this.nativeOK) {
          window.AndroidTTS.speak(text, rate, pitch, String(id));
        } else if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
          this._pickVoice();
          const u = new SpeechSynthesisUtterance(text);
          u.rate = rate; u.pitch = pitch; u.lang = "en-US";
          if (this._voice) u.voice = this._voice;
          u.onend = u.onerror = () => { if (this._pending && this._pending.id === id) this._finish(true); };
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(u);
        } else {
          setTimeout(() => { if (this._pending && this._pending.id === id) this._finish(true); }, 400 + text.length * 60);
        }
      } catch (e) { this._finish(true); }
    });
  },
  /* plays recorded audio/<name>.mp3 when CONFIG.useClips is on, otherwise (or on any error) speaks the text */
  async sayOrClip(name, text, o) {
    if (CONFIG.useClips && store.data.sound) {
      this._finish(false);
      const ok = await new Promise(res => {
        const a = new Audio("audio/" + name + ".mp3");
        this._clip = a;
        a.onended = () => res(true);
        a.onerror = () => res(false);
        a.play().catch(() => res(false));
      });
      if (ok) return true;
    }
    return this.say(text, o);
  },
};
window.__ttsDone = id => { if (Speech._pending && String(Speech._pending.id) === String(id)) Speech._finish(true); };
if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = () => { Speech._voice = null; };

/* say several things in a row; stops as soon as something interrupts it */
async function sayAll(list, o) {
  for (const item of list) {
    if (typeof item === "number") { await sleep(item); continue; }
    const t = typeof item === "string" ? item : item.t;
    const ok = await Speech.say(t, typeof item === "string" ? o : Object.assign({}, o, item));
    if (!ok) return false;
  }
  return true;
}

/* ---------- synthesized sound ---------- */
const Snd = {
  ctx: null, master: null,
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
    }
    this.master.gain.value = store.data.sound ? 0.55 : 0;
    if (this.ctx.state === "suspended") this.ctx.resume();
    return true;
  },
  freq(name) {
    const m = /^([A-G])(#?)(\d)?$/.exec(name);
    const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
    const midi = base + (m[2] ? 1 : 0) + 12 * ((m[3] ? +m[3] : 4) + 1);
    return 440 * Math.pow(2, (midi - 69) / 12);
  },
  tone(f, dur, o) {
    o = o || {};
    const c = this.ctx;
    if (!c) return;
    const t0 = o.when != null ? o.when : c.currentTime;
    const g = c.createGain();
    g.connect(o.out || this.master);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.35, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(dur, 0.06));
    const parts = o.bell ? [[1, 1, "sine"], [2, 0.3, "sine"], [3, 0.12, "sine"]] : [[1, 1, o.type || "sine"]];
    parts.forEach(p => {
      const os = c.createOscillator();
      os.type = p[2];
      os.frequency.setValueAtTime(f * p[0], t0);
      if (o.slideTo) os.frequency.exponentialRampToValueAtTime(o.slideTo * p[0], t0 + dur);
      const pg = c.createGain();
      pg.gain.value = p[1];
      os.connect(pg); pg.connect(g);
      os.start(t0);
      os.stop(t0 + Math.max(dur, 0.06) + 0.05);
    });
  },
  kick(when, out) { this.tone(150, 0.18, { when, out, vol: 0.6, slideTo: 45 }); },
  hat(when, out) { this.tone(7000, 0.05, { when, out, vol: 0.08, type: "square" }); },
  fx(name) {
    if (!store.data.sound || !this.init()) return;
    const t = this.ctx.currentTime;
    if (name === "ok") [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, 0.22, { when: t + i * 0.09, bell: true }));
    else if (name === "no") this.tone(220, 0.28, { type: "triangle", slideTo: 150, vol: 0.3 });
    else if (name === "pop") this.tone(700, 0.12, { type: "triangle", slideTo: 200, vol: 0.4 });
    else if (name === "win") [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
      this.tone(f, 0.25, { when: t + i * 0.11, bell: true }));
    else this.tone(660, 0.07, { type: "triangle", vol: 0.2 }); /* tap */
  },
};
document.addEventListener("pointerdown", () => Snd.init(), { passive: true });

/* plays a song's notes and reports each syllable as it starts */
const Music = {
  handle: null,
  stop() { if (this.handle) { this.handle.stop(); this.handle = null; } },
  play(song, tempo, onNote, onEnd) {
    this.stop();
    if (!Snd.init()) { if (onEnd) onEnd(); return; }
    const c = Snd.ctx, bus = c.createGain();
    bus.connect(Snd.master);
    const beat = 60 / (song.bpm * tempo), timers = [];
    let t = c.currentTime + 0.2;
    song.lines.forEach((ln, li) => ln.l.forEach((nt, si) => {
      const dur = nt.b * beat;
      Snd.tone(Snd.freq(nt.n), Math.min(dur * 1.5, 1.4), { when: t, out: bus, bell: true, vol: 0.4 });
      timers.push(setTimeout(() => onNote(li, si, dur), Math.max(0, (t - c.currentTime) * 1000)));
      t += dur;
    }));
    timers.push(setTimeout(() => { Music.handle = null; if (onEnd) onEnd(); }, Math.max(0, (t - c.currentTime) * 1000 + 400)));
    this.handle = { stop() { timers.forEach(clearTimeout); try { bus.disconnect(); } catch (e) { /* ignore */ } } };
  },
};

/* ---------- confetti ---------- */
function confetti(count) {
  const cv = h("canvas", { class: "confetti" });
  cv.width = innerWidth; cv.height = innerHeight;
  document.body.appendChild(cv);
  const g = cv.getContext("2d"), cols = ["#ff6b6b", "#feca57", "#1dd1a1", "#54a0ff", "#a29bfe", "#ff78c4"];
  const ps = [];
  for (let i = 0; i < (count || 90); i++) {
    ps.push({ x: cv.width / 2, y: cv.height * 0.35, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 14 - 4,
      r: 5 + Math.random() * 7, c: pick(cols), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4 });
  }
  const t0 = performance.now();
  (function frame(now) {
    const k = now - t0;
    g.clearRect(0, 0, cv.width, cv.height);
    ps.forEach(p => {
      p.vy += 0.45; p.x += p.vx; p.y += p.vy; p.a += p.va;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a);
      g.globalAlpha = Math.max(0, 1 - k / 1900);
      g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      g.restore();
    });
    if (k < 1900) requestAnimationFrame(frame); else cv.remove();
  })(t0);
}

/* ---------- finger tracing ---------- */
function traceBox(text, size) {
  const S = 600;
  const guide = h("canvas", { width: S, height: S }), draw = h("canvas", { width: S, height: S });
  const gg = guide.getContext("2d"), dg = draw.getContext("2d");
  gg.textAlign = "center"; gg.textBaseline = "middle";
  gg.font = "bold " + (size || 440) + "px 'Arial Rounded MT Bold', Arial, sans-serif";
  gg.fillStyle = "#e4ebfa"; gg.fillText(text, S / 2, S * 0.54);
  gg.setLineDash([14, 16]); gg.lineWidth = 6; gg.strokeStyle = "#9bb3e8"; gg.strokeText(text, S / 2, S * 0.54);
  const cols = ["#ff6b6b", "#ff9f43", "#1dd1a1", "#54a0ff", "#a29bfe", "#ff78c4"];
  const st = { len: 0, color: 0, last: null };
  dg.lineWidth = 36; dg.lineCap = "round"; dg.lineJoin = "round";
  const pos = e => { const r = draw.getBoundingClientRect(); return { x: (e.clientX - r.left) * S / r.width, y: (e.clientY - r.top) * S / r.height }; };
  draw.addEventListener("pointerdown", e => {
    e.preventDefault(); draw.setPointerCapture(e.pointerId);
    st.last = pos(e); dg.strokeStyle = cols[st.color++ % cols.length];
    dg.beginPath(); dg.moveTo(st.last.x, st.last.y); dg.lineTo(st.last.x + 0.1, st.last.y); dg.stroke();
  });
  draw.addEventListener("pointermove", e => {
    if (!st.last) return;
    const p = pos(e);
    dg.beginPath(); dg.moveTo(st.last.x, st.last.y); dg.lineTo(p.x, p.y); dg.stroke();
    st.len += Math.hypot(p.x - st.last.x, p.y - st.last.y); st.last = p;
  });
  const end = () => { st.last = null; };
  draw.addEventListener("pointerup", end); draw.addEventListener("pointercancel", end);
  return {
    el: h("div", { class: "trace" }, guide, draw),
    clear() { dg.clearRect(0, 0, S, S); st.len = 0; },
    length() { return st.len; },
  };
}

/* ---------- router ---------- */
const Screens = {};
const App = {
  stack: [], ctx: null,
  updateStars() { const s = $("#stars"); if (s) s.textContent = "⭐ " + store.data.stars; },
  addStars(n) {
    store.data.stars += n; store.save(); this.updateStars();
    const s = $("#stars"); if (s) { s.classList.remove("bump"); void s.offsetWidth; s.classList.add("bump"); }
  },
  go(name, params) { this.stack.push({ name, params: params || {} }); this.render(); },
  back() { if (this.stack.length > 1) { this.stack.pop(); this.render(); return true; } return false; },
  home() { this.stack = [{ name: "home", params: {} }]; this.render(); },
  render() {
    if (this.ctx) { this.ctx.dead = true; this.ctx.cleanups.forEach(fn => { try { fn(); } catch (e) { /* ignore */ } }); }
    Speech.stop(); Music.stop();
    const top = this.stack[this.stack.length - 1];
    const root = $("#screen");
    root.innerHTML = ""; root.scrollTop = 0;
    const ctx = this.ctx = {
      root, params: top.params, dead: false, cleanups: [],
      onLeave(fn) { ctx.cleanups.push(fn); },
      later(fn, ms) { const t = setTimeout(() => { if (!ctx.dead) fn(); }, ms); ctx.cleanups.push(() => clearTimeout(t)); return t; },
      every(fn, ms) { const t = setInterval(() => { if (!ctx.dead) fn(); }, ms); ctx.cleanups.push(() => clearInterval(t)); return t; },
      title(t) { $("#title").textContent = t; },
    };
    $("#back").style.visibility = this.stack.length > 1 ? "visible" : "hidden";
    $("#bar").dataset.home = this.stack.length > 1 ? "no" : "yes";
    Screens[top.name](root, ctx, top.params);
  },
};
/* called by the Android back button; true means the page handled it */
window.onAndroidBack = () => App.back();
window.__pauseAudio = () => { Speech.stop(); Music.stop(); };
document.addEventListener("visibilitychange", () => { if (document.hidden) window.__pauseAudio(); });

/* a small centered pop-up */
function modal(content) {
  const m = h("div", { class: "modal", onclick: e => { if (e.target === m) m.remove(); } },
    h("div", { class: "modal-card" }, content, h("button", { class: "btn big", onclick: () => m.remove() }, "OK ✓")));
  document.body.appendChild(m);
  return m;
}
