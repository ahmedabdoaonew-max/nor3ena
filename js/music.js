/* music.js — مشغّل موسيقى ثابت، بيكمّل أثناء الانتقال، وبيتعامل مع غياب الملف */
(function () {
  const App = window.App, C = App.C;
  const Music = (window.Music = {});
  let audio = null, ok = false, btn = null;

  function paint() {
    const on = audio && !audio.paused;
    btn.classList.toggle("playing", !!on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", ok ? (on ? C.ui.musicOn : C.ui.musicOff) : "لا يوجد ملف موسيقى");
    btn.style.opacity = ok ? "1" : ".5";
  }

  Music.init = function () {
    btn = App.$("#btn-music");
    if (!C.music || !C.music.src) { ok = false; paint(); return; }
    audio = new Audio();
    audio.loop = true;
    audio.preload = "none";
    audio.volume = C.music.volume == null ? 0.55 : C.music.volume;
    audio.addEventListener("error", () => { ok = false; paint(); });
    audio.addEventListener("canplay", () => { ok = true; paint(); });
    audio.addEventListener("play", paint);
    audio.addEventListener("pause", paint);
    audio.src = C.music.src;
    ok = true;
    btn.addEventListener("click", () => {
      if (!ok) return;
      if (audio.paused) { App.store.set("music", "on"); Music.play(); } else { App.store.set("music", "off"); audio.pause(); }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && audio && !audio.paused) { audio.pause(); Music._resume = true; }
      else if (!document.hidden && Music._resume) { Music._resume = false; Music.play(); }
    });
    paint();
  };

  /* لازم تتندهي من ضغطة مستخدم */
  Music.play = function () {
    if (!audio || !ok) return Promise.resolve(false);
    const p = audio.play();
    return p && p.then ? p.then(() => { App.store.set("music", "on"); return true; }).catch(() => false) : Promise.resolve(true);
  };
  Music.isOn = () => !!audio && !audio.paused;
  Music.wasOn = () => App.store.get("music", "off") === "on";
})();
