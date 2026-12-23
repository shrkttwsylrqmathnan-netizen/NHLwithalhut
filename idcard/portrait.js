/* 🙂 [V35.189] صورة وجه الكابتن — المالك 22-12: «صورة واضحة محترمة متناسقة للجميع للوجه لكي يتعرّف عليه المطاعم والليدرز بسهولة»
   و«اجعلها مع تأكيد الهويّة مرّةً واحدة». الهاتف يوجّهه ويلتقط وحده، ثمّ يُخرج الصورة بشكلٍ واحد: وجهٌ بالحجم والمكان نفسيهما وخلفيّةٌ واحدة.
     IDPIC.start(video, say) ⇒ { shoot(), stop(), done: Promise<canvas> }     IDPIC.make(canvas) ⇒ { big, small, bg } أو null (لا وجه)
   كلّه في الهاتف: لا صورة تخرج من هنا. عزل الخلفيّة: MediaPipe Selfie Segmentation 0.1.1675465747 (Google، رخصة Apache-2.0، في seg/). */
(function () {
  "use strict";
  var base = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*$/, "");
  var K = 1.88, EY = .475, OUT = 900, SMALL = 400, BG = "#E6EBF2", HOLD = 1500, FRONT = .6;      /* ضلع الصورة بعرض الوجه (المالك: «يجب أن يكون وجهه قريباً»: الرأس ≈ ٧٠٪ من الصورة كصورة الجواز) · موضع الوجه من أعلاها · المقاسان · الخلفيّة الواحدة · مهلة الابتسامة قبل الالتقاط (المالك: «اعجبتني الابتسامة») */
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

  /* ── عزل الشخص عن خلفيّته ── */
  var sg = null, SIMD = (function () { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } })();
  function seg() {
    if (!SIMD) return Promise.reject(new Error("nosimd"));
    return sg || (sg = new Promise(function (ok, no) { if (window.SelfieSegmentation) return ok(); var e = document.createElement("script"); e.src = base + "seg/selfie_segmentation.js"; e.onload = ok; e.onerror = function () { e.remove(); no(new Error("seg")); }; document.head.appendChild(e); }).then(function () {
      var S = new SelfieSegmentation({ locateFile: function (f) { return base + "seg/" + f; } }), next = null; S.setOptions({ modelSelection: 0, selfieMode: false }); S.onResults(function (r) { if (next) { next(r.segmentationMask); next = null; } });
      return S.initialize().then(function () { return { mask: function (c) { return new Promise(function (ok, no) { next = ok; S.send({ image: c }).catch(no); }); }, close: function () { sg = null; try { S.close(); } catch (e) {} } }; });
    }).catch(function (e) { sg = null; throw e; }));
  }

  /* ── الصورة الواحدة الشكل ── */
  async function make(src, ms, at) {      /* at: وضعه صاحبه بيده */
    var f = at || await IDFACE.find(src); if (!f || (!at && (f.q < (f.turn ? 60 : 24) || f.s < Math.min(src.width, src.height) * .16))) return null;   /* وجهٌ مشكوكٌ فيه أو بعيد = لا وجه */ if (f.turn) src = IDFACE.turned(src, f.turn);
    var side = Math.max(1.7 * f.s, Math.min(K * f.s, 2 * Math.min(f.x, src.width - f.x) / .97, (src.height - f.y) / (1 - EY))), n = Math.max(480, Math.min(OUT, Math.round(side))), a = canvas(n, n), g = a.getContext("2d", { willReadFrequently: true }), k = n / side, x0 = f.x - side / 2, y0 = f.y - side * EY;
    g.fillStyle = BG; g.fillRect(0, 0, n, n); g.imageSmoothingQuality = "high"; g.drawImage(src, -x0 * k, -y0 * k, src.width * k, src.height * k);
    var fx = n / 2, fy = n * EY, fs = f.s * k, z = 100 / fs, w = Math.round(n * z), q = canvas(w, w), h = q.getContext("2d", { willReadFrequently: true }); h.drawImage(a, 0, 0, w, w);
    var d = h.getImageData(0, 0, w, w).data, px = new Uint8Array(w * w); for (var i = 0, j = 0; i < px.length; i++, j += 4) px[i] = (2 * d[j] + 7 * d[j + 1] + d[j + 2]) / 10; var p = pose(px, w, w, { x: fx * z, y: fy * z, s: 100 });
    var str = !!at || (p.c >= .48 && Math.abs(p.t) <= 12 && Math.abs(p.d) <= .1);
    if (str && !at && Math.abs(p.t) >= 1.5) { g.fillRect(0, 0, n, n); g.save(); g.translate(fx, fy); g.rotate(-p.t * Math.PI / 180); g.drawImage(src, -f.x * k, -f.y * k, src.width * k, src.height * k); g.restore(); }   /* الميل البسيط يُعدَّل: كلّ الوجوه قائمة */
    even(g, n);
    var bg = 0;
    try {
      var tm, m = await Promise.race([seg().then(function (s) { return s.mask(a); }), new Promise(function (_, no) { tm = setTimeout(function () { no(new Error("slow")); }, ms || 22000); })]); clearTimeout(tm);
      if (m && paste(a, g, m, n, fx, fy, fs)) bg = 1;
    } catch (e) { console.warn("portrait:", e && e.message); }
    var t = canvas(SMALL, SMALL); h = t.getContext("2d"); h.imageSmoothingQuality = "high"; h.drawImage(a, 0, 0, SMALL, SMALL);
    return { big: a.toDataURL("image/jpeg", .88), small: t.toDataURL("image/jpeg", .85), bg: bg, n: n, str: str, p: p };
  }
  /* الإضاءة: لقطةٌ ناقصة الضوء تُرفع كلّها بنسبةٍ واحدة حتى يبلغ أسطع ما فيها البياض. لا يُنظر إلى لون البشرة ولا يُغيَّر وحده */
  function even(g, n) {
    var D = g.getImageData(0, 0, n, n), q = D.data, H = new Uint32Array(256), c = 0, i, v; for (i = 0; i < q.length; i += 16) { H[(2 * q[i] + 7 * q[i + 1] + q[i + 2]) / 10 | 0]++; c++; }
    for (v = 255, c *= .02; v > 0 && (c -= H[v]) > 0;) v--; var k = Math.min(1.4, 228 / Math.max(1, v)); if (k < 1.04) return;
    for (i = 0; i < q.length; i += 4) { q[i] *= k; q[i + 1] *= k; q[i + 2] *= k; } g.putImageData(D, 0, 0);
  }
  /* القناع يُنعَّم حدُّه، ولا يُقبل إن أكل من الوجه أو أبقى الخلفيّة كلّها */
  function paste(a, g, mask, n, fx, fy, fs) {
    var c = canvas(n, n), h = c.getContext("2d", { willReadFrequently: true }); h.imageSmoothingQuality = "high"; h.drawImage(mask, 0, 0, n, n); var M = h.getImageData(0, 0, n, n), d = M.data, A = new Uint8Array(n * n), i, op = true;
    for (i = 3; i < d.length; i += 4000) if (d[i] < 250) { op = false; break; }      /* القناع في الشفافيّة، وعلى بعض الأجهزة في الأحمر */
    for (i = 0; i < A.length; i++) A[i] = op ? d[i * 4] : d[i * 4 + 3];
    soft(A, n, Math.max(1, Math.round(n / 150))); for (i = 0; i < A.length; i++) { var v = (A[i] / 255 - .42) / .4; v = v < 0 ? 0 : v > 1 ? 1 : v; A[i] = 255 * v * v * (3 - 2 * v); }
    var face = 0, fc = 0, all = 0; for (var y = 0; y < n; y += 6) for (var x = 0; x < n; x += 6) { all += A[y * n + x]; if (Math.abs(x - fx) < fs * .26 && Math.abs(y - fy) < fs * .36) { face += A[y * n + x]; fc++; } }
    face /= fc * 255; all /= Math.ceil(n / 6) * Math.ceil(n / 6) * 255; if (face < .93 || all < .2 || all > .97) return false;
    var I = g.getImageData(0, 0, n, n), q = I.data, B = [parseInt(BG.slice(1, 3), 16), parseInt(BG.slice(3, 5), 16), parseInt(BG.slice(5), 16)];
    for (i = 0; i < A.length; i++) { var w = A[i]; if (w === 255) continue; for (var j = 0; j < 3; j++) q[i * 4 + j] = (q[i * 4 + j] * w + B[j] * (255 - w)) / 255; } g.putImageData(I, 0, 0); return true;
  }
  /* تنعيمٌ بالمتوسّط مرّتين أفقيّاً وعموديّاً: القناع صغير، ومن غيره يخرج حدّ الشعر مسنَّناً */
  function soft(A, n, r) {
    var T = new Uint8Array(A.length), w = 2 * r + 1; for (var p = 0; p < 2; p++) { run(A, T, 1, n); run(T, A, n, 1); }
    function run(S, D, dx, dy) { for (var y = 0; y < n; y++) { var o = y * dy, s = S[o] * (r + 1); for (var x = 0; x < r; x++) s += S[o + x * dx]; for (x = 0; x < n; x++) { s += S[o + Math.min(n - 1, x + r) * dx]; D[o + x * dx] = s / w; s -= S[o + Math.max(0, x - r) * dx]; } } }
  }
  window.IDPIC = { start: start, make: make, pose: pose, box: function (Z, side) { return { x: Z.x, y: Z.y - side / 2 + side * EY, s: side / K }; }, warm: function () { return seg().catch(function () {}); }, free: function () { if (sg) sg.then(function (s) { s.close(); }, function () {}); }, SAY: SAY };
})();
