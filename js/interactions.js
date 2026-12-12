/* interactions.js — الافتتاحية، الرسالة، البداية، الكروت، القلب، الأظرف، الأسباب، المفاجأة العشوائية */
(function () {
  const App = window.App, C = App.C, el = App.el;
  const title = (t) => [el("h2", { class: "title", text: t }), el("hr", { class: "rule" })];

  /* ========== 1) الافتتاحية 12:12 ========== */
  App.builders.opening = function (inner, screen) {
    const o = C.opening;
    screen.classList.add("opening");
    const roses = el("div", { class: "roses", "aria-hidden": "true" });
    ["r-tl", "r-br", "r-tr", "r-bl"].forEach((pos) => { const d = el("div", { class: "rose " + pos }); d.innerHTML = App.rose(); roses.appendChild(d); });
    screen.insertBefore(roses, screen.firstChild);
    screen.insertBefore(el("div", { class: "open-hero", "aria-hidden": "true" }), screen.firstChild);
    const [a, b] = o.clock.split(":");
    inner.appendChild(el("div", { class: "clock", "aria-label": o.clock }, [
      el("span", { class: "d", text: a }), el("span", { class: "colon", text: ":" }), el("span", { class: "d", text: b })
    ]));
    inner.appendChild(el("p", { class: "hb", text: o.kicker }));
    inner.appendChild(el("h1", { class: "who", text: C.nameEn }));
    inner.appendChild(el("span", { class: "date-chip en", text: C.birthdayDisplay }));
    inner.appendChild(el("div", { class: "open-lines" }, o.lines.map((l) => el("span", { text: l }))));
    inner.appendChild(el("button", { class: "nav-btn big-btn open-btn", type: "button", text: o.button, onclick: () => {
      window.Music.play();
      window.Petals.shower(30);
      App.$("#stage").style.transition = "";
      setTimeout(() => App.next(), App.reduced ? 0 : 900);
    } }));
    return { onEnter() { window.Petals.ambient(true); } };
  };

  /* ========== 2) الرسالة ========== */
  App.builders.letter = function (inner) {
    const L = C.letter;
    title(L.title).forEach((n) => inner.appendChild(n));
    const seal = el("div", { class: "seal", text: L.sealText });
    const env = el("div", { class: "env", role: "button", tabindex: "0", "aria-label": L.hint }, [
      el("div", { class: "env-body" }), el("div", { class: "env-flap" }), el("div", { class: "env-front" }), seal
    ]);
    const hint = el("p", { class: "hint", text: L.hint });
    const paper = el("div", { class: "paper" });
    L.paragraphs.forEach((t) => paper.appendChild(el("p", { text: t })));
    inner.append(env, hint, paper);
    let done = false;
    async function open() {
      if (done) return; done = true;
      env.classList.add("open"); hint.style.display = "none";
      window.Petals.burstAt(env, 12);
      await App.sleep(900);
      env.style.display = "none";
      paper.classList.add("show");
      const ps = App.$$("p", paper);
      for (const p of ps) { p.classList.add("in"); await App.sleep(1100); }
    }
    env.addEventListener("click", open);
    env.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    return {};
  };

  /* ========== 3) بداية الحكاية ========== */
  App.builders.story = function (inner) {
    const S = C.story;
    title(S.title).forEach((n) => inner.appendChild(n));
    const [y, m, d] = C.startDate.split("-").map(Number);
    const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const cal = el("div", { class: "cal en", "aria-hidden": "true", style: "display:grid;grid-template-columns:repeat(7,1fr);gap:4px;width:min(100%,300px);margin:6px auto;font-size:15px" });
    "SMTWTFS".split("").forEach((c) => cal.appendChild(el("span", { text: c, style: "opacity:.5;letter-spacing:.1em" })));
    for (let i = 0; i < first; i++) cal.appendChild(el("span"));
    for (let i = 1; i <= days; i++) {
      const hit = i === d;
      cal.appendChild(el("span", { text: String(i), style: hit
        ? "background:linear-gradient(135deg,#e9a3b7,#b9556f);color:#fff;border-radius:50%;line-height:30px;height:30px;box-shadow:0 0 0 5px rgba(233,163,183,.35),0 0 22px rgba(201,166,107,.7)"
        : "line-height:30px;height:30px;opacity:.7" }));
    }
    const card = el("div", { class: "story-card" }, [
      el("p", { class: "story-date", text: C.startDateDisplayEn }),
      el("p", { class: "story-time", text: C.startTimeDisplayEn }),
      cal,
      el("div", { class: "story-lines" }, S.lines.map((l) => el("p", { class: "body-text", text: l })))
    ]);
    inner.appendChild(card);
    return {};
  };

  /* ========== كروت تتقلب (أشياء بحبها + أسباب) ========== */
  function flipCard(frontNodes, back, cls) {
    const b = el("button", { class: "flip " + cls, type: "button", "aria-pressed": "false" }, [
      el("div", { class: "flip-in" }, [
        el("div", { class: "face f" }, frontNodes),
        el("div", { class: "face b" }, [el("span", { text: back })])
      ])
    ]);
    b.addEventListener("click", () => {
      const on = b.classList.toggle("on");
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) window.Petals.burstAt(b, 6);
    });
    return b;
  }
  App.builders.loves = function (inner) {
    const S = C.loves;
    title(S.title).forEach((n) => inner.appendChild(n));
    inner.appendChild(el("p", { class: "hint", text: S.hint }));
    const g = el("div", { class: "flipgrid" });
    S.cards.forEach((c, i) => g.appendChild(flipCard([el("span", { text: c.front })], c.back, "v" + ((i % 4) + 1))));
    inner.style.maxWidth = "720px"; inner.appendChild(g);
    return {};
  };
  App.builders.reasons = function (inner) {
    const S = C.reasons;
    title(S.title).forEach((n) => inner.appendChild(n));
    inner.appendChild(el("p", { class: "hint", text: S.hint }));
    const g = el("div", { class: "flipgrid" });
    S.items.slice(0, 12).forEach((r, i) => {
      const n = String(i + 1).padStart(2, "0");
      g.appendChild(flipCard([el("span", { class: "num", text: n }), el("span", { text: r.title })], r.text, "v" + ((i % 4) + 1)));
    });
    inner.style.maxWidth = "720px"; inner.appendChild(g);
    return {};
  };

  /* ========== القلب التفاعلي ========== */
  App.builders.heart = function (inner) {
    const S = C.heart, pick = App.bag(S.messages);
    title(S.title).forEach((n) => inner.appendChild(n));
    inner.appendChild(el("p", { class: "hint", text: S.hint }));
    const stage = el("div", { class: "heart-stage", role: "button", tabindex: "0", "aria-label": S.hint });
    stage.innerHTML =
      '<svg class="heart-svg" viewBox="0 0 100 92" aria-hidden="true"><defs>' +
      '<linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd7e1" stop-opacity=".95"/><stop offset=".55" stop-color="#e9a3b7" stop-opacity=".85"/><stop offset="1" stop-color="#b9556f" stop-opacity=".9"/></linearGradient>' +
      '<radialGradient id="hs" cx="30%" cy="25%" r="40%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
      '<path d="M50 88C20 66 4 48 4 28 4 14 14 4 28 4c9 0 17 5 22 13C55 9 63 4 72 4c14 0 24 10 24 24 0 20-16 38-46 60z" fill="url(#hg)" stroke="rgba(255,255,255,.8)" stroke-width="1.5"/>' +
      '<path d="M50 88C20 66 4 48 4 28 4 14 14 4 28 4c9 0 17 5 22 13C55 9 63 4 72 4c14 0 24 10 24 24 0 20-16 38-46 60z" fill="url(#hs)"/>' +
      '<path d="M20 20c3-7 9-10 15-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/></svg>';
    const msg = el("p", { class: "heart-msg", "aria-live": "polite" });
    const cue = el("p", { class: "cue-top", "aria-hidden": "true" }, [el("span", { class: "arr", text: "↓" }), el("span", { class: "cue-t", text: S.cues[0] }), el("span", { class: "arr", text: "↓" })]);
    const side = (cls, a) => el("span", { class: "cue-side " + cls, "aria-hidden": "true" }, [el("span", { class: "arr", text: a }), el("span", { class: "cue-t", text: S.cues[0] })]);
    const sideL = side("l", "→"), sideR = side("r", "←");
    const wrap = el("div", { class: "heart-wrap" }, [sideL, stage, sideR]);
    const seen = el("p", { class: "seen", "aria-live": "polite" });
    inner.append(cue, wrap, msg, seen);
    let taps = 0; const shown = new Set();
    const svg = App.$(".heart-svg", stage);
    stage.addEventListener("pointermove", (e) => {
      if (App.reduced) return;
      const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      svg.style.animation = "none"; svg.style.transform = "rotateY(" + (x * 24) + "deg) rotateX(" + (-y * 24) + "deg)";
    });
    const reset = () => { svg.style.transform = ""; svg.style.animation = ""; };
    stage.addEventListener("pointerleave", reset); stage.addEventListener("pointerup", () => setTimeout(reset, 250));
    function tap() {
      stage.classList.remove("beat"); void stage.offsetWidth; stage.classList.add("beat");
      window.Petals.burstAt(stage, 16);
      msg.style.opacity = 0;
      const m = pick(); shown.add(m); taps++;
      const c = S.cues[Math.min(taps, S.cues.length - 1)];
      App.$$(".cue-t", inner).forEach((n) => { n.textContent = c; });
      seen.textContent = S.seenLabel + ": " + shown.size + " / " + S.messages.length;
      setTimeout(() => { msg.textContent = m; msg.style.opacity = 1; }, 220);
      if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) {}
    }
    stage.addEventListener("click", tap);
    stage.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } });
    return {};
  };

  /* ========== افتحي لما... ========== */
  App.builders.openWhen = function (inner) {
    const S = C.openWhen;
    title(S.title).forEach((n) => inner.appendChild(n));
    const hint = el("p", { class: "hint", text: S.hint });
    const grid = el("div", { class: "env-grid" });
    const reader = el("div", { class: "reader" });
    inner.append(hint, grid, reader);
    S.letters.forEach((l) => {
      grid.appendChild(el("button", { class: "mini-env", type: "button", onclick: () => read(l) }, [
        el("span", { class: "mini-seal", text: "♡" }), el("span", { class: "t", text: l.label })
      ]));
    });
    async function read(l) {
      grid.style.display = "none"; hint.style.display = "none";
      reader.textContent = "";
      const env = el("div", { class: "env" }, [el("div", { class: "env-body" }), el("div", { class: "env-flap" }), el("div", { class: "env-front" }), el("div", { class: "seal", text: "♡" })]);
      env.style.cursor = "default";
      const paper = el("div", { class: "paper" });
      paper.appendChild(el("p", { class: "ow-t", text: l.label, style: "color:var(--rose-deep);font-size:20px" }));
      l.text.split("\n").forEach((t) => paper.appendChild(el("p", { text: t })));
      const back = el("button", { class: "nav-btn ghost", type: "button", text: S.back, style: "display:none", onclick: () => {
        reader.classList.remove("show"); reader.textContent = ""; grid.style.display = ""; hint.style.display = ""; App.$(".screen.active").scrollTop = 0;
      } });
      reader.append(env, paper, back); reader.classList.add("show");
      App.$(".screen.active").scrollTop = 0;
      await App.sleep(350); env.classList.add("open"); window.Petals.burstAt(env, 8);
      await App.sleep(900); env.style.display = "none"; paper.classList.add("show");
      for (const p of App.$$("p", paper)) { p.classList.add("in"); await App.sleep(850); }
      back.style.display = "";
    }
    return { onLeave() { reader.classList.remove("show"); reader.textContent = ""; grid.style.display = ""; hint.style.display = ""; } };
  };

  /* ========== العداد ========== */
  App.builders.counter = function (inner) {
    const S = C.counter, L = S.labels;
    title(S.title).forEach((n) => inner.appendChild(n));
    inner.appendChild(el("p", { class: "body-text", text: S.text }));
    const n = {};
    const grid = el("div", { class: "count-grid" });
    [["days", L.days], ["hours", L.hours], ["minutes", L.minutes], ["seconds", L.seconds]].forEach(([k, lab]) => {
      n[k] = el("b", { text: "0" });
      grid.appendChild(el("div", { class: "cbox" }, [n[k], el("span", { text: lab })]));
    });
    inner.appendChild(grid);
    return { onEnter() { window.Countdown.start(n); }, onLeave() { window.Countdown.stop(); } };
  };

  /* ========== الخط الزمني ========== */
  App.builders.timeline = function (inner) {
    const S = C.timeline;
    title(S.title).forEach((n) => inner.appendChild(n));
    const wrap = el("div", { class: "tl" });
    (S.events || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0)).forEach((e, i) => {
      const kids = [];
      if (e.date) kids.push(el("p", { class: "tl-date", text: e.date }));
      if (e.title) kids.push(el("h3", { class: "tl-title", text: e.title }));
      if (e.text) kids.push(el("p", { class: "tl-text", text: e.text }));
      if (e.image) { const im = el("img", { class: "tl-img", src: e.image, alt: e.title || "", loading: "lazy", decoding: "async" }); im.addEventListener("error", () => im.remove()); kids.push(im); }
      wrap.appendChild(el("div", { class: "tl-item" + (i === 0 ? " first" : "") }, kids));
    });
    wrap.appendChild(el("div", { class: "tl-item empty" }, [el("p", { class: "tl-text", text: S.emptyHint })]));
    inner.appendChild(wrap);
    return {};
  };

  /* ========== زر المفاجأة العشوائية ✦ ========== */
  (function () {
    const list = C.secrets || [], pick = App.bag(list), modal = App.$("#secret-modal"), btn = App.$("#btn-secret"), close = App.$("#secret-close");
    const cues = C.ui.secretCues || ["دوس هنا"];
    close.textContent = C.ui.close; btn.setAttribute("aria-label", C.ui.surprise); btn.title = C.ui.surprise;
    const another = App.el("button", { class: "nav-btn", type: "button", id: "secret-another", text: C.ui.secretAnother });
    const count = App.el("p", { class: "secret-count", id: "secret-count" });
    close.parentNode.insertBefore(another, close); close.classList.add("ghost");
    close.parentNode.insertBefore(count, another);
    const bubble = App.el("div", { class: "star-cue", id: "star-cue", "aria-hidden": "true" }, [App.el("span", { class: "arr", text: "↑" }), App.el("span", { class: "cue-t", text: cues[0] })]);
    document.body.appendChild(bubble);
    let taps = App.store.get("secretTaps", 0); const seen = new Set();
    function setCue() {
      if (taps >= list.length * 2) { bubble.classList.add("gone"); return; }
      App.$(".cue-t", bubble).textContent = cues[Math.min(taps, cues.length - 1)];
    }
    setCue();
    function show() {
      if (!list.length) return;
      const m = pick(); seen.add(m); taps++; App.store.set("secretTaps", taps);
      App.$("#secret-text").textContent = m;
      count.textContent = seen.size + " / " + list.length;
      modal.hidden = false; another.focus();
      window.Petals.burstAt(btn, 10, { gold: true });
      setCue();
    }
    btn.addEventListener("click", show);
    another.addEventListener("click", show);
  })();

  /* إغلاق الطبقات العامة */
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t.closest && t.closest("[data-close]")) {
      const ov = t.closest(".overlay");
      if (ov) { ov.hidden = true; if (ov.id === "video-overlay") { const v = App.$("#final-video"); v.pause(); } }
    } else if (t.classList && (t.classList.contains("secret-modal") || t.id === "lightbox")) t.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    App.$$(".overlay").forEach((o) => { if (!o.hidden) { o.hidden = true; if (o.id === "video-overlay") App.$("#final-video").pause(); } });
  });
})();
