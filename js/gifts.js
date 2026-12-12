/* gifts.js — صندوق الهدية، المفاجأة الأخيرة، الفيديو، إعادة التجربة */
(function () {
  const App = window.App, C = App.C, el = App.el;
  const title = (t) => [el("h2", { class: "title", text: t }), el("hr", { class: "rule" })];

  /* ========== الهدية ========== */
  App.builders.gift = function (inner) {
    const G = C.gift;
    title(G.title).forEach((n) => inner.appendChild(n));
    const hint = el("p", { class: "hint", text: G.hint });
    const box = el("div", { class: "gift", role: "button", tabindex: "0", "aria-label": G.hint });
    box.innerHTML = '<div class="g-glow"></div><div class="g-base"><div class="g-rib-v"></div></div><div class="g-lid"><div class="g-rib-v"></div><div class="g-bow"></div></div>';
    const roses = el("div", { style: "display:flex;gap:10px;justify-content:center;margin-top:-6px", "aria-hidden": "true" });
    [64, 84, 64].forEach((s, i) => { const d = el("div", { style: "width:" + s + "px;opacity:.95;" + (i === 1 ? "margin-top:12px" : "") }); d.innerHTML = App.rose(); roses.appendChild(d); });
    const msg = el("div", { class: "gift-msg" }, G.message.map((t) => el("p", { class: "body-text", text: t })));
    inner.append(hint, box, roses, msg);
    let opened = false;
    function open() {
      if (opened) return; opened = true;
      box.classList.add("open"); hint.style.display = "none";
      window.Petals.burstAt(box, 22, { gold: true }); window.Petals.shower(14);
      setTimeout(() => msg.classList.add("show"), App.reduced ? 0 : 900);
    }
    box.addEventListener("click", open);
    box.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    return {};
  };

  /* ========== المفاجأة النهائية ========== */
  App.builders.finale = function (inner) {
    const F = C.finale;
    title(F.title).forEach((n) => inner.appendChild(n));
    inner.appendChild(el("div", { class: "fin-lines" }, F.lines.map((l) => el("p", { text: l }))));
    const btn = el("button", { class: "nav-btn big-btn", type: "button", text: F.button, onclick: play });
    inner.appendChild(btn);

    /* شاشة السينما */
    let cinema = App.$("#cinema");
    if (cinema) cinema.remove();
    cinema = el("div", { class: "cinema", id: "cinema", role: "dialog", "aria-label": F.title });
    const ci = el("div", { class: "inner" });
    const ps = F.paragraphs.map((t) => el("p", { class: "fin-p", text: t }));
    const sign = el("p", { class: "sign", text: F.signature });
    const dt = el("p", { class: "sign-date", text: F.date });
    const closing = el("p", { class: "closing", text: F.closing });
    const acts = el("div", { class: "fin-actions" });
    if (C.video && C.video.src) acts.appendChild(el("button", { class: "nav-btn", type: "button", text: F.videoButton, onclick: openVideo }));
    acts.appendChild(el("button", { class: "nav-btn ghost", type: "button", text: F.restartButton, onclick: () => { cinema.classList.remove("on"); App.restart(); } }));
    acts.style.opacity = 0;
    const r = el("div", { class: "rose", style: "position:static;width:96px;transform:none;animation:none" }); r.innerHTML = App.rose();
    ci.append(r, ...ps, sign, dt, closing, acts);
    cinema.appendChild(ci);
    document.body.appendChild(cinema);

    let running = false;
    async function play() {
      if (running) return; running = true;
      window.Music.play();
      cinema.classList.add("on");
      window.Petals.shower(48);
      await App.sleep(1500);
      for (const p of ps) { p.classList.add("in"); await App.sleep(2100); if (!cinema.classList.contains("on")) return; }
      window.Petals.shower(26);
      sign.classList.add("in"); await App.sleep(900);
      dt.classList.add("in"); await App.sleep(900);
      closing.classList.add("in"); await App.sleep(1100);
      acts.style.transition = "opacity 1s"; acts.style.opacity = 1;
    }
    function reset() {
      running = false;
      App.$$(".in", cinema).forEach((n) => n.classList.remove("in"));
      acts.style.opacity = 0;
    }
    return { onLeave() { cinema.classList.remove("on"); reset(); }, onReset: reset };
  };

  /* ========== الفيديو (Full Screen) ========== */
  function openVideo() {
    const ov = App.$("#video-overlay"), v = App.$("#final-video");
    if (!C.video || !C.video.src) return;
    v.onerror = () => { ov.hidden = true; App.toast("ملف الفيديو مش موجود لسه. حطّيه في assets/videos وغيّري المسار في config.js"); };
    if (!v.getAttribute("src")) { v.src = C.video.src; if (C.video.poster) v.poster = C.video.poster; }
    ov.hidden = false;
    const p = v.play(); if (p && p.catch) p.catch(() => {});
    if (ov.requestFullscreen) ov.requestFullscreen().catch(() => {});
    const m = App.$("#music-note"); void m;
    if (window.Music.isOn()) { window.Music._wasOn = true; document.querySelector("#btn-music").click(); }
  }
  App.$("#video-overlay").addEventListener("click", function () {});
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && !App.$("#video-overlay").hidden) { /* يفضل مفتوح في الشاشة العادية */ } });
  new MutationObserver(() => {
    const ov = App.$("#video-overlay");
    if (ov.hidden) {
      App.$("#final-video").pause();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      if (window.Music._wasOn) { window.Music._wasOn = false; window.Music.play(); }
    }
  }).observe(App.$("#video-overlay"), { attributes: true, attributeFilter: ["hidden"] });
})();
