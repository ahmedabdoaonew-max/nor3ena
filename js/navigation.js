/* navigation.js — نظام التنقل بين الشاشات من غير إعادة تحميل */
(function () {
  const App = window.App, C = App.C, el = App.el;
  const ORDER = ["opening", "letter", "story", "gallery", "loves", "heart", "openWhen", "reasons", "counter", "timeline", "gift", "finale"];
  let steps = [], cur = -1, busy = false;

  const stage = App.$("#stage"), top = App.$("#topbar"), nav = App.$("#bottomnav");
  const bPrev = App.$("#btn-prev"), bNext = App.$("#btn-next"), fill = App.$("#progress-fill"), label = App.$("#step-label");
  bPrev.textContent = C.ui.back; bNext.textContent = C.ui.next;

  function enabled(k) { return k === "opening" || !C.sections || C.sections[k] !== false; }

  App.build = function () {
    stage.textContent = "";
    steps = [];
    ORDER.filter(enabled).forEach((k) => {
      const build = App.builders[k];
      if (!build) return;
      const screen = el("section", { class: "screen", id: "screen-" + k, "aria-label": k });
      const inner = el("div", { class: "inner" });
      screen.appendChild(inner);
      let hooks = {};
      try { hooks = build(inner, screen) || {}; } catch (err) { console.error("[" + k + "]", err); return; }
      stage.appendChild(screen);
      steps.push({ key: k, screen, hooks });
    });
  };

  function chrome() {
    const last = steps.length - 1, k = steps[cur].key;
    const first = cur === 0;
    top.classList.toggle("hidden", false);
    nav.classList.toggle("hidden", first);
    bPrev.disabled = first;
    bNext.style.display = cur === last ? "none" : "";
    fill.style.width = (last ? (cur / last) * 100 : 100) + "%";
    label.textContent = first ? "12:12" : String(cur).padStart(2, "0") + " / " + String(last).padStart(2, "0");
    document.title = first ? "NOURHAN — 12:12" : "NOURHAN — 12:12 · " + k;
  }

  App.go = function (i, instant) {
    if (busy || i < 0 || i >= steps.length || i === cur) return;
    busy = true;
    const from = steps[cur], to = steps[i];
    if (from) { from.screen.classList.remove("active"); try { from.hooks.onLeave && from.hooks.onLeave(); } catch (err) { console.error(err); } }
    cur = i;
    to.screen.scrollTop = 0;
    to.screen.classList.add("active");
    App.store.set("step", cur);
    chrome();
    try { to.hooks.onEnter && to.hooks.onEnter(to.screen); } catch (err) { console.error(err); }
    if (cur > 0) window.Petals.burst(innerWidth / 2, innerHeight * .55, 6);
    setTimeout(() => { busy = false; }, instant || App.reduced ? 0 : 650);
  };
  App.next = () => App.go(cur + 1);
  App.prev = () => App.go(cur - 1);
  App.index = () => cur;

  App.restart = function () {
    steps.forEach((s) => s.hooks.onReset && s.hooks.onReset());
    window.Countdown.stop();
    App.store.del("step");
    const was = cur; cur = -1; busy = false;
    App.build();
    App.go(0, true);
    void was;
  };

  bNext.addEventListener("click", App.next);
  bPrev.addEventListener("click", App.prev);
  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("button,[role=button]") && (e.key === "Enter" || e.key === " ")) return;
    if (!App.$$(".overlay").every((o) => o.hidden)) return;
    if (cur < 1) return;
    if (e.key === "ArrowLeft") App.next(); else if (e.key === "ArrowRight") App.prev();
  });

  /* سحب أفقي لتغيير الشاشة (على الأجزاء اللي مش تفاعلية) */
  let sx = null, sy = null, st = 0;
  stage.addEventListener("touchstart", (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (sx == null || cur < 1) { sx = null; return; }
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    const interactive = e.target.closest && e.target.closest("figure,.gal,.flip,.heart-stage,.env,.gift,.mini-env,button");
    sx = null;
    if (interactive || Date.now() - st > 600) return;
    if (Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(dy) * 2) (dx < 0 ? App.next : App.prev)();
  }, { passive: true });

  App.start = function () {
    App.build();
    const saved = App.store.get("step", 0);
    App.go(Math.min(saved, steps.length - 1) || 0, true);
  };
})();
