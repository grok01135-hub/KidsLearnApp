/* Start-up: header buttons, settings pop-up, first screen. */
"use strict";

function openSettings() {
  const soundBtn = h("button", { class: "btn big alt", onclick: () => {
    store.data.sound = !store.data.sound; store.save(); Snd.init();
    soundBtn.textContent = store.data.sound ? "🔊 Sound: On" : "🔇 Sound: Off";
    if (!store.data.sound) Speech.stop();
  } }, store.data.sound ? "🔊 Sound: On" : "🔇 Sound: Off");
  const speed = h("input", { type: "range", min: "0.5", max: "1.2", step: "0.05", value: String(store.data.rate), "aria-label": "Voice speed",
    oninput: () => { store.data.rate = +speed.value; store.save(); },
    onchange: () => Speech.say("This is how I sound.") });
  const reset = h("button", { class: "btn alt", onclick: () => {
    store.data.stars = 0; store.data.best = {}; store.save(); App.updateStars(); reset.textContent = "Stars cleared ✓";
  } }, "Clear my stars");
  modal(h("div", { class: "settings" }, h("h2", {}, "Settings"), soundBtn,
    h("label", {}, "🐢 Voice speed 🐇", speed), reset,
    h("p", { class: "muted" }, "Works without internet. No ads. Nothing is collected.")));
}

document.addEventListener("DOMContentLoaded", () => {
  $("#back").addEventListener("click", () => { Snd.fx("tap"); App.back(); });
  $("#gear").addEventListener("click", openSettings);
  $("#title").addEventListener("click", () => { if (App.stack.length > 1) App.home(); });
  App.updateStars();
  App.home();
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
});
