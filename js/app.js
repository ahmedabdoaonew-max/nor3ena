/* app.js — helpers مشتركة + حالة الجلسة */
(function () {
  const C = window.CONFIG;
  const App = (window.App = { C, builders: {}, hooks: {} });

  App.reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  App.$ = (s, r) => (r || document).querySelector(s);
  App.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  App.sleep = (ms) => new Promise((r) => setTimeout(r, App.reduced ? Math.min(ms, 30) : ms));

  App.el = function (tag, props, kids) {
    const e = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    (kids || []).forEach((c) => c && e.appendChild(typeof c === "string" ? document.createTextNode(c) : c));
    return e;
  };

  /* نص فيه \n يتحول لأسطر */
  App.setLines = function (node, text) {
    node.textContent = "";
    String(text).split("\n").forEach((l, i) => {
      if (i) node.appendChild(document.createElement("br"));
      node.appendChild(document.createTextNode(l));
    });
    return node;
  };

  /* حفظ الحالة داخل الجلسة فقط */
  App.store = {
    get(k, d) { try { const v = sessionStorage.getItem("n1212." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { sessionStorage.setItem("n1212." + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { sessionStorage.removeItem("n1212." + k); } catch (e) {} }
  };

  /* خلط بدون تكرار قبل ما كل الرسائل تظهر */
  App.bag = function (arr) {
    let pool = [], last = -1;
    return function () {
      if (!arr.length) return "";
      if (!pool.length) {
        pool = arr.map((_, i) => i).sort(() => Math.random() - 0.5);
        if (pool.length > 1 && pool[pool.length - 1] === last) pool.unshift(pool.pop());
      }
      last = pool.pop();
      return arr[last];
    };
  };

  /* الألوان من config -> متغيرات CSS */
  App.applyColors = function () {
    const c = C.colors || {}, m = { blush: "--blush", rose: "--rose", roseDeep: "--rose-deep", ivory: "--ivory", gold: "--gold", ink: "--ink" };
    for (const k in m) if (c[k]) document.documentElement.style.setProperty(m[k], c[k]);
  };

  /* وردة SVG مرسومة بالكود (طبقات بتلات + أوراق) */
  let roseN = 0;
  App.rose = function () {
    const id = "r" + ++roseN, NS = "http://www.w3.org/2000/svg";
    const petal = "M0 0C-26 -14 -30 -52 0 -60C30 -52 26 -14 0 0Z";
    const layers = [
      { n: 6, s: 1.0, r: 0, a: "#f6c3d0", b: "#e58fa8" },
      { n: 5, s: 0.78, r: 18, a: "#f2a9bc", b: "#d9708c" },
      { n: 4, s: 0.58, r: 40, a: "#ec92aa", b: "#c9546f" },
      { n: 3, s: 0.38, r: 12, a: "#e07b96", b: "#b9436a" },
      { n: 2, s: 0.22, r: 70, a: "#d3607f", b: "#9f3556" }
    ];
    let s = '<svg xmlns="' + NS + '" viewBox="-80 -80 160 160" aria-hidden="true"><defs>';
    layers.forEach((L, i) => {
      s += '<radialGradient id="' + id + "g" + i + '" cx="50%" cy="85%" r="85%"><stop offset="0" stop-color="' + L.b + '"/><stop offset="1" stop-color="' + L.a + '"/></radialGradient>';
    });
    s += '<radialGradient id="' + id + 'l" cx="30%" cy="30%"><stop offset="0" stop-color="#b9cdb4"/><stop offset="1" stop-color="#7f9d80"/></radialGradient></defs>';
    for (let k = 0; k < 4; k++) s += '<path transform="rotate(' + (k * 90 + 40) + ') translate(0,-34) scale(.9)" d="M0 0C-14 -10 -14 -40 0 -50C14 -40 14 -10 0 0Z" fill="url(#' + id + 'l)" opacity=".95"/>';
    layers.forEach((L, i) => {
      for (let k = 0; k < L.n; k++) {
        s += '<path transform="rotate(' + (L.r + (360 / L.n) * k) + ") scale(" + L.s + ')" d="' + petal + '" fill="url(#' + id + "g" + i + ')" stroke="rgba(255,255,255,.35)" stroke-width="1"/>';
      }
    });
    s += '<circle r="4" fill="#9f3556" opacity=".7"/></svg>';
    return s;
  };

  App.toast = function (text) {
    const m = App.$("#secret-modal");
    App.$("#secret-text").textContent = text;
    m.hidden = false;
  };
})();
