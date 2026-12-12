/* gallery.js — معرض Editorial + عرض بالحجم الكامل بالسحب */
(function () {
  const App = window.App, C = App.C, el = App.el;

  App.builders.gallery = function (inner, screen) {
    const g = C.gallery, photos = (g.photos || []).filter((p) => p && p.src);
    inner.appendChild(el("h2", { class: "title", text: g.title }));
    inner.appendChild(el("hr", { class: "rule" }));
    if (g.hint) inner.appendChild(el("p", { class: "hint", text: g.hint }));
    const grid = el("div", { class: "gal" });
    photos.forEach((p, i) => {
      const img = el("img", { src: p.src, alt: p.caption || ("ذكرى " + (i + 1)), loading: "lazy", decoding: "async" });
      img.addEventListener("error", () => { img.style.display = "none"; });
      const fig = el("figure", { class: p.span || "", tabindex: "0", role: "button", "aria-label": "تكبير الصورة " + (i + 1) }, [img, p.caption ? el("figcaption", { text: p.caption }) : null]);
      fig.addEventListener("click", () => open(i));
      fig.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } });
      grid.appendChild(fig);
    });
    inner.style.maxWidth = "680px";
    inner.appendChild(grid);
    if (!photos.length) inner.appendChild(el("p", { class: "hint", text: "ضيفي صورك من config.js" }));

    /* ظهور تدريجي عند التمرير */
    const figs = App.$$("figure", grid);
    function reveal() { figs.forEach((f, i) => setTimeout(() => f.classList.add("in"), App.reduced ? 0 : i * 110)); }
    if ("IntersectionObserver" in window && !App.reduced) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { root: screen, threshold: 0.12 });
      figs.forEach((f) => io.observe(f));
      return { onEnter() {} };
    }
    return { onEnter: reveal };
  };

  /* ---- Lightbox ---- */
  const box = App.$("#lightbox"), img = App.$("#lb-img"), cap = App.$("#lb-cap"), cnt = App.$("#lb-count");
  let idx = 0, list = [];

  function show(i) {
    list = (C.gallery.photos || []).filter((p) => p && p.src);
    if (!list.length) return;
    idx = (i + list.length) % list.length;
    img.src = list[idx].src; img.alt = list[idx].caption || "";
    cap.textContent = list[idx].caption || "";
    cnt.textContent = (idx + 1) + " / " + list.length;
  }
  function open(i) { show(i); box.hidden = false; App.$(".overlay-close", box).focus(); }
  const prev = () => show(idx - 1), next = () => show(idx + 1);
  App.$(".lb-prev").addEventListener("click", prev);
  App.$(".lb-next").addEventListener("click", next);
  /* سحب باللمس / الماوس: يسار = التالي (RTL) */
  let sx = null;
  const fig = App.$("figure", box);
  fig.addEventListener("pointerdown", (e) => { sx = e.clientX; });
  fig.addEventListener("pointerup", (e) => {
    if (sx == null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
  });
  fig.addEventListener("pointercancel", () => { sx = null; });
  document.addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "ArrowLeft") next(); else if (e.key === "ArrowRight") prev();
  });
})();
