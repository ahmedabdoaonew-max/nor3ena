/* countdown.js — عدّاد حسب توقيت القاهرة (Asia/Cairo) مع الصيفي/الشتوي */
(function () {
  const App = window.App, C = App.C;
  const Countdown = (window.Countdown = {});

  /* احتياطي لو المتصفح مفيهوش بيانات المناطق الزمنية: قاعدة مصر (من 2023: آخر جمعة أبريل -> آخر خميس أكتوبر) */
  function lastWeekday(y, m, wd) { const d = new Date(Date.UTC(y, m + 1, 0)); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() - wd + 7) % 7)); return d.getUTCDate(); }
  function cairoFallback(utcMs) {
    const y = new Date(utcMs).getUTCFullYear(), H = 3600000;
    if (y < 2023) return 2 * H;
    const start = Date.UTC(y, 3, lastWeekday(y, 3, 5), 0) - 2 * H;     // آخر جمعة أبريل 00:00 توقيت محلي (+2)
    const end = Date.UTC(y, 9, lastWeekday(y, 9, 4), 24) - 3 * H;      // آخر خميس أكتوبر 24:00 توقيت محلي (+3)
    return utcMs >= start && utcMs < end ? 3 * H : 2 * H;
  }
  /* فرق التوقيت (بالمللي ثانية) بين المنطقة الزمنية وUTC عند لحظة معيّنة */
  function offsetAt(tz, utcMs) {
    try {
      const f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
      const o = {};
      f.formatToParts(new Date(utcMs)).forEach((p) => (o[p.type] = p.value));
      const asUtc = Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute, +o.second);
      return asUtc - Math.floor(utcMs / 1000) * 1000;
    } catch (e) {
      return tz === "Asia/Cairo" ? cairoFallback(utcMs) : 0;
    }
  }
  /* تحويل "وقت حائط" في منطقة زمنية إلى لحظة UTC حقيقية */
  Countdown.zonedToUtc = function (dateStr, timeStr, tz) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const [h, mi, s] = (timeStr || "00:00:00").split(":").map(Number);
    const wall = Date.UTC(y, m - 1, d, h, mi, s || 0);
    let utc = wall - offsetAt(tz, wall);
    utc = wall - offsetAt(tz, utc);
    return utc;
  };
  Countdown.startMs = () => Countdown.zonedToUtc(C.startDate, C.startTime, C.timezone || "Asia/Cairo");
  Countdown.parts = function (now) {
    let diff = Math.max(0, Math.floor(((now == null ? Date.now() : now) - Countdown.startMs()) / 1000));
    const days = Math.floor(diff / 86400); diff -= days * 86400;
    const hours = Math.floor(diff / 3600); diff -= hours * 3600;
    const minutes = Math.floor(diff / 60);
    return { days, hours, minutes, seconds: diff - minutes * 60 };
  };

  let timer = 0, nodes = null;
  function paint() {
    const p = Countdown.parts();
    const f = new Intl.NumberFormat("en-US");
    nodes.days.textContent = f.format(p.days);
    nodes.hours.textContent = String(p.hours).padStart(2, "0");
    nodes.minutes.textContent = String(p.minutes).padStart(2, "0");
    nodes.seconds.textContent = String(p.seconds).padStart(2, "0");
  }
  Countdown.start = function (n) {
    nodes = n; Countdown.stop(); paint();
    const loop = () => { paint(); timer = setTimeout(loop, 1000 - (Date.now() % 1000) + 5); };
    timer = setTimeout(loop, 1000 - (Date.now() % 1000) + 5);
  };
  Countdown.stop = function () { clearTimeout(timer); timer = 0; };
})();
