/* petals.js — بتلات ورد على Canvas خفيفة (بتتوقف لما مفيش حاجة تتحرك) */
(function () {
  const App = window.App;
  const cv = App.$("#petals"), ctx = cv.getContext("2d");
  const P = (window.Petals = {});
  const cols = ["#f8cdd8", "#f2a9bc", "#fbe3e8", "#e58fa8", "#fff1f4"];
  const gold = ["#e9d3a4", "#c9a66b", "#f4e6c3"];
  let list = [], raf = 0, ambient = false, w = 0, h = 0, dpr = 1, last = 0;
  const small = () => innerWidth < 600;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener("resize", size); size();

  function make(x, y, opt) {
    const g = opt && opt.gold;
    const a = (opt && opt.burst) ? Math.random() * Math.PI * 2 : 0, sp = (opt && opt.burst) ? 1.5 + Math.random() * 3.5 : 0;
    return {
      x, y, s: 7 + Math.random() * 9, r: Math.random() * 6.28, vr: (Math.random() - .5) * .05,
      vx: (opt && opt.burst) ? Math.cos(a) * sp : (Math.random() - .5) * .6,
      vy: (opt && opt.burst) ? Math.sin(a) * sp - 2 : .7 + Math.random() * 1.2,
      ph: Math.random() * 6.28, sw: .6 + Math.random() * .9, life: 1,
      col: (g ? gold : cols)[Math.floor(Math.random() * (g ? gold.length : cols.length))],
      burst: !!(opt && opt.burst)
    };
  }

  function draw(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, .65 + .35 * Math.sin(p.ph));
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.col;
    ctx.beginPath();
    ctx.moveTo(0, -p.s);
    ctx.bezierCurveTo(p.s * .9, -p.s * .5, p.s * .7, p.s * .6, 0, p.s);
    ctx.bezierCurveTo(-p.s * .7, p.s * .6, -p.s * .9, -p.s * .5, 0, -p.s);
    ctx.fill(); ctx.restore();
  }

  function tick(t) {
    const dt = Math.min(2, (t - last) / 16.7 || 1); last = t;
    ctx.clearRect(0, 0, w, h);
    const cap = small() ? 14 : 28;
    if (ambient && list.filter((p) => !p.burst).length < cap && Math.random() < .06 * dt) list.push(make(Math.random() * w, -20));
    list = list.filter((p) => p.y < h + 30 && p.life > 0);
    list.forEach((p) => {
      p.ph += .04 * dt; p.r += p.vr * dt;
      if (p.burst) { p.vy += .09 * dt; p.vx *= .985; p.life -= .006 * dt; }
      else p.vx += Math.sin(p.ph) * .015 * p.sw;
      p.x += p.vx * dt; p.y += p.vy * dt;
      draw(p);
    });
    if (list.length || ambient) raf = requestAnimationFrame(tick); else { raf = 0; ctx.clearRect(0, 0, w, h); }
  }
  function kick() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  document.addEventListener("visibilitychange", () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (list.length || ambient) kick(); });

  P.ambient = function (on) { ambient = !!on && !App.reduced; if (ambient) kick(); };
  P.burst = function (x, y, n, opt) {
    if (App.reduced) return;
    n = Math.min(n || 14, small() ? 18 : 30);
    for (let i = 0; i < n; i++) list.push(make(x, y, Object.assign({ burst: true }, opt)));
    kick();
  };
  P.burstAt = function (el, n, opt) { const r = el.getBoundingClientRect(); P.burst(r.left + r.width / 2, r.top + r.height / 2, n, opt); };
  P.shower = function (n) {
    if (App.reduced) return;
    n = Math.min(n || 26, small() ? 26 : 50);
    for (let i = 0; i < n; i++) { const p = make(Math.random() * w, -20 - Math.random() * h * .6); p.vy += .6; list.push(p); }
    kick();
  };
})();
