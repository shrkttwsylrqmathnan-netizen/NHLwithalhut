/* 🗺️ [V35.199] خريطةٌ صغيرة بلا مكتبةٍ خارجيّة — المالك 25-12: «اريد ان يختار المنفذ موقعه على الخريطة لكي يظهر عند الكباتن ايضا».
   تُستعمل في ثلاثة أماكن بالملفّ نفسه: تطبيق المنافذ (يختار) · تطبيق الكابتن (يرى ويذهب) · مركز الحوت (يراه وحسب: المنفذ وحده يحدّده).
   لماذا لا Leaflet؟ صفحة المنفذ ماليّة وسياسة أمانها تمنع أيّ كودٍ من خارج موقعنا، والمطلوب هنا نقطةٌ واحدة على خريطة.
   البلاط: OpenStreetMap (مجّانيّ بشرط كتابة المصدر، ويطلب أن يُعرف الموقع ⇒ referrerPolicy: عنوان الموقع وحده بلا الصفحة).

     PINMAP.make(box, { ll, z, pick, lock, pins: [{ ll, n, off }], me, onPin(i), onMove(ll) })
       pick: الدبّوس ثابتٌ في الوسط والخريطة تتحرّك تحته · lock: للعرض وحده (لا تسحب، فلا تعلق الصفحة تحت الإصبع)
       ⇒ { get() "35.46810,44.39220" · moved() · go(ll, z) · pins(L) · me(ll) · fit() · pick(i) }
     PINMAP.parse("35.4,44.3") ⇒ [35.4, 44.3] أو null · PINMAP.km(a, b) · PINMAP.find() ⇒ وعدٌ بموقع الهاتف { ll, acc } */
(function () {
  "use strict";
  var T = 256, MIN = 10, MAX = 18, HOME = [35.4681, 44.3922], R = Math.PI / 180;
  var world = function (z) { return T * Math.pow(2, z); };
  function px(ll, z) { var s = Math.sin(ll[0] * R), w = world(z); return [(ll[1] + 180) / 360 * w, (.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * w]; }
  function un(p, z) { var w = world(z), n = Math.PI - 2 * Math.PI * p[1] / w; return [Math.atan(.5 * (Math.exp(n) - Math.exp(-n))) / R, p[0] / w * 360 - 180]; }
  function parse(v) { var m = Array.isArray(v) ? v : /^\s*(\d{2}(?:\.\d+)?)\s*,\s*(\d{2}(?:\.\d+)?)\s*$/.exec(String(v == null ? "" : v)); if (!m) return null; var a = Array.isArray(v) ? [+v[0], +v[1]] : [+m[1], +m[2]]; return a[0] >= 34.6 && a[0] <= 36.1 && a[1] >= 43.2 && a[1] <= 45 ? a : null; }   /* حدود كركوك نفسها في الخادم */
  function km(a, b) { var x = Math.sin((b[0] - a[0]) * R / 2), y = Math.sin((b[1] - a[1]) * R / 2); return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(a[0] * R) * Math.cos(b[0] * R) * y * y)); }
  var PIN = '<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M17 1.5C8.4 1.5 1.5 8.3 1.5 16.8 1.5 28.5 17 42.5 17 42.5s15.500-14 15.500-25.700C32.500 8.300 25.600 1.500 17 1.500z" fill="currentColor" stroke="#fff" stroke-width="2.500"/><circle cx="17" cy="16.500" r="5.600" fill="#fff"/></svg>';
  var CSS = '.pm{position:relative;overflow:hidden;direction:ltr;background:#e9eef0;border-radius:14px;touch-action:none;user-select:none;-webkit-user-select:none;color:var(--pm,#0b57d0)}.pm.lk{touch-action:auto}'
    + '.pm-t{position:absolute;left:50%;top:50%;width:0;height:0}.pm-t img{position:absolute;width:256px;height:256px;max-width:none;border:0;pointer-events:none}'
    + '.pm-p{position:absolute;z-index:2;width:44px;height:48px;margin:-46px 0 0 -22px;padding:0;border:0;background:none;color:inherit;cursor:pointer;display:flex;align-items:flex-end;justify-content:center}.pm-p svg{width:30px;height:39px;display:block;filter:drop-shadow(0 2px 2px rgba(0,0,0,.28))}.pm-p.off{color:#8a9199}.pm-p.on{z-index:3}.pm-p.on svg{width:39px;height:50px}'
    + '.pm-c{position:absolute;left:50%;top:50%;width:40px;height:52px;margin:-51px 0 0 -20px;pointer-events:none;z-index:4;transition:transform .16s}.pm-c svg{width:40px;height:52px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.3))}.pm.mv .pm-c{transform:translateY(-9px)}.pm-d{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#111;opacity:.38;pointer-events:none}'
    + '.pm-m{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:#1a73e8;border:3px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.18),0 1px 5px rgba(0,0,0,.35);z-index:1;pointer-events:none;box-sizing:border-box}'
    + '.pm-z{position:absolute;right:10px;top:10px;display:flex;flex-direction:column;gap:8px;z-index:5}.pm-z button{width:44px;height:44px;border:0;border-radius:12px;background:#fff;color:#1c1c1e;font:600 24px/1 system-ui,sans-serif;box-shadow:0 1px 4px rgba(0,0,0,.25);cursor:pointer}'
    + '.pm-a{position:absolute;left:0;bottom:0;background:rgba(255,255,255,.82);color:#333;font:11px/1.6 system-ui,sans-serif;padding:0 6px;border-radius:0 6px 0 0;z-index:5;text-decoration:none}'
    + '.pm-e{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;direction:rtl;padding:0 20px;color:#444;font-size:14px;font-weight:600;z-index:1}';
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
  function make(box, o) {
    o = o || {}; if (!document.getElementById("pmCss")) { var st = el("style"); st.id = "pmCss"; st.textContent = CSS; document.head.appendChild(st); }
    var c = parse(o.ll) || HOME.slice(), z = o.z || (parse(o.ll) ? 16 : 13), s = 1, L = [], me = parse(o.me), on = -1, touched = false, tiles = {}, okN = 0, badN = 0, pend = 0;
    box.textContent = ""; box.classList.add("pm"); box.classList.toggle("lk", !!o.lock);
    var lay = el("div", "pm-t"), pinL = el("div"), err = el("div", "pm-e"); err.hidden = true; box.append(err, lay, pinL);
    if (o.pick) { box.append(el("div", "pm-d"), el("div", "pm-c", PIN)); }
    if (!o.lock) { var zb = el("div", "pm-z"); [["+", "تكبير", 1], ["−", "تصغير", -1]].forEach(function (b) { var e = el("button"); e.type = "button"; e.textContent = b[0]; e.setAttribute("aria-label", b[1]); e.onclick = function () { zoom(b[2]); }; zb.appendChild(e); }); box.appendChild(zb); }
    var at = el(o.lock ? "span" : "a", "pm-a"); at.textContent = "© OpenStreetMap"; if (!o.lock) { at.href = "https://www.openstreetmap.org/copyright"; at.target = "_blank"; at.rel = "noopener"; } box.appendChild(at);
    if (o.pick) { box.tabIndex = 0; box.setAttribute("role", "application"); box.setAttribute("aria-label", "الخريطة: حرّكها حتى تصير العلامة على المكان"); }

    function draw() {
      pend = 0; var w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
      var p = px(c, z), hw = w / 2 / s, hh = h / 2 / s, n = Math.pow(2, z), keep = {};
      lay.style.transform = s === 1 ? "" : "scale(" + s + ")";
      for (var x = Math.floor((p[0] - hw) / T); x <= Math.floor((p[0] + hw) / T); x++) for (var y = Math.floor((p[1] - hh) / T); y <= Math.floor((p[1] + hh) / T); y++) {
        if (y < 0 || y >= n || x < 0 || x >= n) continue; var k = z + "/" + x + "/" + y, i = keep[k] = tiles[k]; if (!i) i = keep[k] = tiles[k] = tile(k);
        i.style.left = Math.round(x * T - p[0]) + "px"; i.style.top = Math.round(y * T - p[1]) + "px";
      }
      Object.keys(tiles).forEach(function (k) { if (!keep[k]) { tiles[k].remove(); delete tiles[k]; } });
      place(me && meEl(), me, p, w, h); L.forEach(function (q) { place(q.e, q.ll, p, w, h); });
    }
    function place(e, ll, p, w, h) { if (!e) return; var q = px(ll, z); e.style.left = (q[0] - p[0]) * s + w / 2 + "px"; e.style.top = (q[1] - p[1]) * s + h / 2 + "px"; }
    function tile(k) { var i = new Image(); i.alt = ""; i.draggable = false; i.referrerPolicy = "strict-origin-when-cross-origin"; i.onload = function () { okN++; err.hidden = true; }; i.onerror = function () { badN++; i.style.visibility = "hidden"; if (!okN && badN > 1) { err.textContent = "لم تُحمَّل الخريطة. تأكّد من الإنترنت."; err.hidden = false; } }; i.src = "https://tile.openstreetmap.org/" + k + ".png"; lay.appendChild(i); return i; }
    var mE = null; function meEl() { if (!mE) { mE = el("div", "pm-m"); mE.title = "أنت هنا"; box.appendChild(mE); } return mE; }
    function soon() { if (!pend) pend = requestAnimationFrame(draw); }
    function zoom(d) { var v = Math.max(MIN, Math.min(MAX, z + d)); if (v !== z) { z = v; soon(); } }
    function moved() { touched = true; if (o.onMove) o.onMove(c.slice()); }
    function pan(dx, dy) { var p = px(c, z); c = un([p[0] - dx / s, p[1] - dy / s], z); var b = parse([Math.max(34.6, Math.min(36.1, c[0])), Math.max(43.2, Math.min(45, c[1]))]); if (b) c = b; soon(); }
    /* إصبعٌ يحرّك وإصبعان يكبّران حول الوسط (الدبّوس لا يهرب من مكانه) */
    if (!o.lock) {
      var pts = new Map(), d0 = 0, got = false, gap = function () { var a = Array.from(pts.values()); return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); };
      box.addEventListener("pointerdown", function (e) { if (e.target.closest("button,a")) return; box.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) d0 = gap(); });
      box.addEventListener("pointermove", function (e) { var p = pts.get(e.pointerId); if (!p) return; var dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (!dx && !dy) return; box.classList.add("mv"); got = true; if (pts.size === 1) pan(dx, dy); else if (pts.size === 2 && d0) { s = Math.max(.35, Math.min(3.2, gap() / d0)); soon(); } });
      var up = function (e) { if (!pts.delete(e.pointerId)) return; if (s !== 1) { z = Math.max(MIN, Math.min(MAX, z + Math.round(Math.log(s) / Math.LN2))); s = 1; soon(); } if (!pts.size) { box.classList.remove("mv"); if (got) { got = false; moved(); } } };
      box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
      var wh = 0; box.addEventListener("wheel", function (e) { e.preventDefault(); wh += e.deltaY; if (Math.abs(wh) > 60) { zoom(wh < 0 ? 1 : -1); wh = 0; } }, { passive: false });
      box.addEventListener("dblclick", function (e) { if (!e.target.closest("button,a")) zoom(1); });
      box.addEventListener("keydown", function (e) { var v = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (v) { e.preventDefault(); pan(v[0], v[1]); moved(); } else if (e.key === "+" || e.key === "=") zoom(1); else if (e.key === "-") zoom(-1); });
    }
    function setPins(P) { L.forEach(function (q) { q.e.remove(); }); on = -1; L = (P || []).map(function (q, i) { var ll = parse(q.ll); if (!ll) return null; var e = el("button", "pm-p" + (q.off ? " off" : ""), PIN); e.type = "button"; e.setAttribute("aria-label", q.n || "منفذ"); e.title = q.n || ""; e.onclick = function () { pick(i); if (o.onPin) o.onPin(i); }; pinL.appendChild(e); return { ll: ll, e: e, i: i }; }).filter(Boolean); soon(); }
    function pick(i) { on = i; L.forEach(function (q) { q.e.classList.toggle("on", q.i === on); }); }
    function fit() { var P = L.map(function (q) { return q.ll; }); if (me) P.push(me); if (!P.length) return; var w = Math.max(80, box.clientWidth - 50), h = Math.max(80, box.clientHeight - 64);
      for (z = 16; z > MIN; z--) { var X = P.map(function (q) { return px(q, z); }), x = X.map(function (q) { return q[0]; }), y = X.map(function (q) { return q[1]; }); if (Math.max.apply(0, x) - Math.min.apply(0, x) <= w && Math.max.apply(0, y) - Math.min.apply(0, y) <= h) break; }
      X = P.map(function (q) { return px(q, z); }); x = X.map(function (q) { return q[0]; }); y = X.map(function (q) { return q[1]; }); c = un([(Math.max.apply(0, x) + Math.min.apply(0, x)) / 2, (Math.max.apply(0, y) + Math.min.apply(0, y)) / 2 - 17], z); soon(); }
    if (window.ResizeObserver) new ResizeObserver(soon).observe(box);
    setPins(o.pins); draw();
    return { get: function () { return c[0].toFixed(5) + "," + c[1].toFixed(5); }, moved: function () { return touched; }, go: function (ll, zz) { var v = parse(ll); if (!v) return false; c = v; if (zz) z = zz; soon(); moved(); return true; },
      pins: setPins, me: function (ll) { me = parse(ll); if (!me && mE) { mE.remove(); mE = null; } soon(); }, fit: fit, pick: pick };
  }
  function find() {
    return new Promise(function (ok, no) {
      if (!navigator.geolocation) return no(new Error("هذا المتصفّح لا يعرف الموقع. حرّك الخريطة بيدك."));
      navigator.geolocation.getCurrentPosition(function (p) { var ll = parse([p.coords.latitude, p.coords.longitude]); ll ? ok({ ll: ll, acc: Math.round(p.coords.accuracy || 0) }) : no(new Error("موقعك الآن خارج كركوك. حرّك الخريطة بيدك.")); },
        function (e) { no(new Error(e && e.code === 1 ? "لم يُسمح بالموقع. اسمح به من إعدادات المتصفّح، أو حرّك الخريطة بيدك." : "لم يُعرف موقعك الآن. حرّك الخريطة بيدك.")); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 });
    });
  }
  window.PINMAP = { make: make, parse: parse, km: km, find: find, px: px, un: un };
})();
