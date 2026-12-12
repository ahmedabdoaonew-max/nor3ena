/* boot.js — شاشة التحميل ثم تشغيل التجربة */
(function () {
  const App = window.App, C = App.C;
  App.applyColors();
  App.$("#pre-text").textContent = C.ui.loading;
  window.Music.init();
  const fill = App.$("#pre-fill");
  let p = 0;
  const t = setInterval(() => { p = Math.min(90, p + 9); fill.style.width = p + "%"; }, 120);
  const fonts = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2200))]) : Promise.resolve();
  Promise.all([fonts, new Promise((r) => setTimeout(r, App.reduced ? 100 : 1300))]).then(() => {
    clearInterval(t); fill.style.width = "100%";
    try { App.start(); } catch (e) { console.error(e); }
    setTimeout(() => App.$("#preloader").classList.add("done"), 250);
  });
})();
