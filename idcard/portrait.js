/* 🙂 [V35.189] صورة وجه الكابتن — المالك 22-12: «صورة واضحة محترمة متناسقة للجميع للوجه لكي يتعرّف عليه المطاعم والليدرز بسهولة»
   و«اجعلها مع تأكيد الهويّة مرّةً واحدة». الهاتف يوجّهه ويلتقط وحده، ثمّ يُخرج الصورة بشكلٍ واحد: وجهٌ بالحجم والمكان نفسيهما.
   🌿 [V35.199] الخلفيّة كما هي — المالك 25-12: «لا اريد تغير خلفية الصورة… لان تغير الخلفية يشوه الصورة اتركها طبيعية افضل».
     IDPIC.start(video, say) ⇒ { shoot(), stop(), done: Promise<canvas> }     IDPIC.make(canvas) ⇒ { big, small } أو null (لا وجه)
   كلّه في الهاتف: لا صورة تخرج من هنا. */
(function () {
  "use strict";
  var K = 1.88, EY = .475, OUT = 900, SMALL = 400, HOLD = 1500, FRONT = .6;      /* ضلع الصورة بعرض الوجه (المالك: «يجب أن يكون وجهه قريباً»: الرأس ≈ ٧٠٪ من الصورة كصورة الجواز) · موضع الوجه من أعلاها · المقاسان · مهلة الابتسامة قبل الالتقاط (المالك: «اعجبتني الابتسامة») */
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); return c; }

  /* ── الكاميرا الأماميّة: عدسةٌ توجّه، وعدٌّ قصير حين يصحّ كلّ شيء، ثمّ أوضح لقطةٍ من خمس ── */
  var SAY = { none: "ضع وجهك داخل الإطار", two: "صوّر وحدك", far: "قرّب الهاتف من وجهك", near: "أبعد الهاتف قليلاً", mid: "اجعل وجهك في وسط الإطار", dark: "المكان مظلم، قف في ضوءٍ أقوى", glare: "الضوء قويّ على وجهك", back: "الضوء خلفك، استدر نحوه", side: "نصف وجهك مظلم، واجه الضوء", tilt: "رأسك مائل، اجعله مستقيماً", turn: "انظر إلى الكاميرا مباشرةً", move: "ثبّت الهاتف", good: "ممتاز، ابتسم" };
  function start(video, say) {
    var stream = null, off = false, hang = setTimeout(function () { if (!stream) { stop(); done.no(new Error("hang")); } }, 15000), force = false, okAt = 0, last = null, seen = null, top = 0, t0 = Date.now(), done = {};
    done.p = new Promise(function (ok, no) { done.ok = ok; done.no = no; });
    function stop() { off = true; clearTimeout(hang); if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } video.srcObject = null; }
    function look(cv) {
      var vw = video.videoWidth, vh = video.videoHeight; if (!vw) return Promise.resolve(null);
      var k = 320 / Math.max(vw, vh); cv.width = Math.round(vw * k); cv.height = Math.round(vh * k); cv.getContext("2d", { willReadFrequently: true }).drawImage(video, 0, 0, cv.width, cv.height);
      return IDFACE.live(cv).then(function (r) {
        var f = r.faces[0], W = cv.width, H = cv.height, m = Math.min(W, H); if (!f) { last = null; return "none"; } seen = { x: f.x / k, y: f.y / k, s: f.s / k };
        if (r.faces[1] && r.faces[1].s > f.s * .55 && r.faces[1].q > 25) return "two";
        /* المالك: «يجب ألّا يلتقط الصورة إلّا إذا كان الوجه مستقيماً». من طالت محاولته (لحيةٌ أو شعرٌ غير متناظر) يُقاس بأفضل ما بلغه هو، لا بأقلّ من .48 */
        var p = pose(r.px, W, H, f); if (Math.abs(p.t) < 12) top = Math.max(top, p.c); var need = Date.now() - t0 > 9000 ? Math.max(.48, Math.min(FRONT, top - .05)) : FRONT;
        seen.bent = Math.abs(p.t) > 6 ? "tilt" : p.c < need || Math.abs(p.d) > .09 ? "turn" : "";
        if (f.s < m * .35) return "far"; if (f.s > m * .56) return "near";
        if (Math.abs(f.x - W / 2) > m * .085 || Math.abs(f.y - H * .47) > m * .16) return "mid";
        var L = light(r.px, W, H, f); seen.dim = L.f < 38; if (seen.bent && L.f >= 48) return seen.bent; if (L.f < 48 || (L.f < 72 && L.a < 72)) return "dark"; if (L.f > 214) return "glare"; if (L.b - L.f > 88 && L.f < 105) return "back"; if (Math.abs(L.l - L.r) > 80) return "side";
        var mv = last && (Math.abs(last.x - f.x) + Math.abs(last.y - f.y)) > m * .035; last = { x: f.x, y: f.y }; return mv ? "move" : "good";
      });
    }
    function loop(cv) {
      if (off) return; look(cv).then(function (w) {
        if (off) return; if (w === null) return wait(120).then(function () { loop(cv); });
        var now = Date.now(); if (w === "good") okAt = okAt || now; else okAt = 0;
        say(w, SAY[w], okAt ? Math.min(1, (now - okAt) / HOLD) : 0);
        if ((okAt && now - okAt >= HOLD) || (force && seen && !seen.dim && !seen.bent && w !== "none" && w !== "two")) return snap();
        wait(90).then(function () { loop(cv); });
      }).catch(function (e) { if (!off) { stop(); done.no(e); } });
    }
    async function snap() {      /* أوضح خمس لقطات: الاهتزاز يفسد الواحدة ولا يفسدها كلّها */
      var best = canvas(video.videoWidth, video.videoHeight), top = -1, t = canvas(160, 160), g = t.getContext("2d", { willReadFrequently: true }), f = seen;
      for (var i = 0; i < 5 && !off; i++) { g.drawImage(video, f.x - f.s / 2, f.y - f.s / 2, f.s, f.s, 0, 0, 160, 160); var v = sharp(g.getImageData(0, 0, 160, 160).data, 160); if (v > top) { top = v; best.getContext("2d").drawImage(video, 0, 0); } await wait(80); }
      if (off) return; stop(); done.ok(best);
    }
    var md = navigator.mediaDevices; if (!md || !md.getUserMedia) done.no(new Error("nocam"));
    else IDFACE.boot().then(function () { return md.getUserMedia({ audio: false, video: { facingMode: "user", width: { ideal: 1600 }, height: { ideal: 1200 } } }); }).then(function (s) {
      if (off) { s.getTracks().forEach(function (t) { t.stop(); }); return; } stream = s; video.muted = true; video.playsInline = true; video.srcObject = s; return Promise.resolve(video.play()).then(function () { say("none", SAY.none, 0); loop(canvas(1, 1)); }); })
      .catch(function (e) { stop(); done.no(e); });
    return { shoot: function () { force = true; }, stop: stop, done: done.p };
  }
  function sharp(p, w) { var s = 0, q = 0, n = 0; for (var y = 1; y < w - 1; y++) for (var x = 1; x < w - 1; x++) { var i = (y * w + x) * 4 + 1, v = 4 * p[i] - p[i - 4] - p[i + 4] - p[i - w * 4] - p[i + w * 4]; s += v; q += v * v; n++; } return q / n - (s / n) * (s / n); }
  /* ضوء الوجه: وسطه ونصفاه وما حوله */
  function light(px, W, H, f) {
    var sum = function (x0, x1, y0, y1) { var s = 0, n = 0; for (var y = Math.max(0, y0 | 0); y < Math.min(H, y1); y += 2) for (var x = Math.max(0, x0 | 0); x < Math.min(W, x1); x += 2) { s += px[y * W + x]; n++; } return n ? s / n : 128; };
    var a = f.s * .32, t = f.y - f.s * .25, b = f.y + f.s * .38; return { f: sum(f.x - a, f.x + a, t, b), l: sum(f.x - a, f.x - a * .1, t, b), r: sum(f.x + a * .1, f.x + a, t, b), a: sum(0, W, 0, H), b: (sum(0, f.x - f.s * .9, 0, f.y) + sum(f.x + f.s * .9, W, 0, f.y)) / 2 };
  }

  /* ── استقامة الوجه: الوجه المستقيم متناظرٌ حول محورٍ قائم. px رماديّ W×H، f مكان الوجه ⇒ { t: ميل الرأس بالدرجات، d: انزياح المحور عن الوسط، c: قوّة
     التناظر }. قيس على وجوهٍ مولَّدة: الميل بخطأ درجتين، ومستقيمٌ ⇒ .75–.9، ملتفٌّ 15° ⇒ .58، ملتفٌّ 35° ⇒ .34–.4، ولا يغيّره ضوءٌ جانبيّ ولا اهتزاز ── */
  function pose(px, W, H, f) {
    var N = 56, M = N + 1, F = N / 1.36, k = f.s / F, P = new Float32Array(N * N), Z = new Float32Array(N * N), I = new Float64Array(M * M), Q = new Float64Array(M * M), x, y, v, r = 5;
    for (y = 0; y < N; y++) { var a = 0, b = 0; for (x = 0; x < N; x++) { v = P[y * N + x] = px[Math.max(0, Math.min(H - 1, Math.round(f.y + (y - N / 2 + .5) * k))) * W + Math.max(0, Math.min(W - 1, Math.round(f.x + (x - N / 2 + .5) * k)))]; a += v; b += v * v; I[(y + 1) * M + x + 1] = I[y * M + x + 1] + a; Q[(y + 1) * M + x + 1] = Q[y * M + x + 1] + b; } }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {      /* كلّ نقطةٍ نسبةً إلى ما حولها: ضوءٌ من جانبٍ واحد لا يُفسد القياس */
      var x0 = Math.max(0, x - r), x1 = Math.min(N, x + r + 1), y0 = Math.max(0, y - r) * M, y1 = Math.min(N, y + r + 1) * M, n = (x1 - x0) * (y1 - y0) / M, m = (I[y1 + x1] - I[y0 + x1] - I[y1 + x0] + I[y0 + x0]) / n, q = (Q[y1 + x1] - Q[y0 + x1] - Q[y1 + x0] + Q[y0 + x0]) / n;
      Z[y * N + x] = (P[y * N + x] - m) / (Math.sqrt(Math.max(0, q - m * m)) + 6);
    }
    function at(x, y) { var a = x | 0, b = y | 0; if (a < 0 || b < 0 || a > N - 2 || b > N - 2) return 0; var u = x - a, v = y - b, i = b * N + a; return (Z[i] * (1 - u) + Z[i + 1] * u) * (1 - v) + (Z[i + N] * (1 - u) + Z[i + N + 1] * u) * v; }
    function sym(t, d) {
      var c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180), ab = 0, aa = 0, bb = 0;
      for (var v = -.34; v <= .44; v += .03) for (var u = .05; u <= .4; u += .03) { var X = N / 2 - .5 + (d * c - v * s) * F, Y = N / 2 - .5 + (d * s + v * c) * F, A = at(X + u * c * F, Y + u * s * F), B = at(X - u * c * F, Y - u * s * F); ab += A * B; aa += A * A; bb += B * B; }
      return ab / Math.sqrt(aa * bb + 1e-6);
    }
    var g = { c: -2, t: 0, d: 0 }, e, t, d; for (t = -28; t <= 28; t += 4) for (d = -.18; d <= .181; d += .02) { e = sym(t, d); if (e > g.c) g = { c: e, t: t, d: d }; }
    for (t = g.t - 3, y = g.t + 3, d = g.d; t <= y; t++) { e = sym(t, d); if (e > g.c) g = { c: e, t: t, d: d }; }
    return g;
  }

  /* ── الصورة الواحدة الشكل ── */
  async function make(src, at) {      /* at: وضعه صاحبه بيده */
    var f = at || await IDFACE.find(src); if (!f || (!at && (f.q < (f.turn ? 60 : 24) || f.s < Math.min(src.width, src.height) * .16))) return null;   /* وجهٌ مشكوكٌ فيه أو بعيد = لا وجه */ if (f.turn) src = IDFACE.turned(src, f.turn);
    var side0 = Math.max(1.7 * f.s, Math.min(K * f.s, 2 * Math.min(f.x, src.width - f.x) / .97, (src.height - f.y) / (1 - EY), f.y / EY)), side = Math.min(side0, src.width, src.height), n = Math.max(480, Math.min(OUT, Math.round(side))), a = canvas(n, n), g = a.getContext("2d", { willReadFrequently: true }), k = n / side, x0 = Math.max(0, Math.min(src.width - side, f.x - side / 2)), y0 = Math.max(0, Math.min(src.height - side, f.y - side * EY));
    g.imageSmoothingQuality = "high"; g.drawImage(src, -x0 * k, -y0 * k, src.width * k, src.height * k);
    var fx = (f.x - x0) * k, fy = (f.y - y0) * k, fs = f.s * k, z = 100 / fs, w = Math.round(n * z), q = canvas(w, w), h = q.getContext("2d", { willReadFrequently: true }); h.drawImage(a, 0, 0, w, w);
    var d = h.getImageData(0, 0, w, w).data, px = new Uint8Array(w * w); for (var i = 0, j = 0; i < px.length; i++, j += 4) px[i] = (2 * d[j] + 7 * d[j + 1] + d[j + 2]) / 10; var p = pose(px, w, w, { x: fx * z, y: fy * z, s: 100 });
    var str = !!at || (p.c >= .48 && Math.abs(p.t) <= 12 && Math.abs(p.d) <= .1);
    if (str && !at && Math.abs(p.t) >= 1.5 && inside(src, f, x0, y0, side, p.t)) { g.save(); g.translate(fx, fy); g.rotate(-p.t * Math.PI / 180); g.drawImage(src, -f.x * k, -f.y * k, src.width * k, src.height * k); g.restore(); }   /* الميل البسيط يُعدَّل: كلّ الوجوه قائمة */
    even(g, n);
    var t = canvas(SMALL, SMALL); h = t.getContext("2d"); h.imageSmoothingQuality = "high"; h.drawImage(a, 0, 0, SMALL, SMALL);
    return { big: a.toDataURL("image/jpeg", .88), small: t.toDataURL("image/jpeg", .85), n: n, str: str, p: p };
  }
  /* هل تبقى زوايا الإطار داخل اللقطة بعد تعديل الميل؟ وإلّا تُترك كما صُوّرت */
  function inside(src, f, x0, y0, side, t) {
    var c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180); return [[x0, y0], [x0 + side, y0], [x0, y0 + side], [x0 + side, y0 + side]].every(function (q) { var u = q[0] - f.x, v = q[1] - f.y, x = f.x + u * c - v * s, y = f.y + u * s + v * c; return x >= 0 && y >= 0 && x <= src.width && y <= src.height; });
  }
  /* الإضاءة: لقطةٌ ناقصة الضوء تُرفع كلّها بنسبةٍ واحدة حتى يبلغ أسطع ما فيها البياض. لا يُنظر إلى لون البشرة ولا يُغيَّر وحده */
  function even(g, n) {
    var D = g.getImageData(0, 0, n, n), q = D.data, H = new Uint32Array(256), c = 0, i, v; for (i = 0; i < q.length; i += 16) { H[(2 * q[i] + 7 * q[i + 1] + q[i + 2]) / 10 | 0]++; c++; }
    for (v = 255, c *= .02; v > 0 && (c -= H[v]) > 0;) v--; var k = Math.min(1.4, 228 / Math.max(1, v)); if (k < 1.04) return;
    for (i = 0; i < q.length; i += 4) { q[i] *= k; q[i + 1] *= k; q[i + 2] *= k; } g.putImageData(D, 0, 0);
  }
  window.IDPIC = { start: start, make: make, pose: pose, box: function (Z, side) { return { x: Z.x, y: Z.y - side / 2 + side * EY, s: side / K }; }, SAY: SAY };
})();
