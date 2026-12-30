/* 🪪 [V35.183] إيجاد الوجه في وجه البطاقة على هاتف الكابتن نفسه — المالك 22-12: «اريده ان يسحب صورته من هويته».
   IDFACE.find(canvas) ⇒ { x, y, s, q, turn } بوحدات الصورة بعد تدويرها turn ربعَ دورة، أو null. لا شيء يُرسل إلى أحد.
   الخوارزميّة pico (N. Markuš وآخرون) وملفّ التدريب facefinder من github.com/nenadmarkus/pico — رخصة MIT (LICENSE-pico.txt). */
(function () {
  "use strict";
  var base = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*$/, ""), ready = null;
  function boot() {
    return ready || (ready = fetch(base + "facefinder.bin").then(function (r) { if (!r.ok) throw new Error("face " + r.status); return r.arrayBuffer(); }).then(function (ab) {
      var v = new DataView(ab), d = v.getInt32(8, true), n = v.getInt32(12, true), L = 1 << d, codes = new Int8Array(n * 4 * L), pred = new Float32Array(n * L), thr = new Float32Array(n), p = 16;
      if (d < 1 || d > 12 || ab.byteLength !== 16 + n * ((L - 1) * 4 + L * 4 + 4)) throw new Error("face model");
      for (var t = 0; t < n; t++) {
        codes.set(new Int8Array(ab, p, (L - 1) * 4), t * 4 * L + 4); p += (L - 1) * 4;
        for (var i = 0; i < L; i++, p += 4) pred[t * L + i] = v.getFloat32(p, true);
        thr[t] = v.getFloat32(p, true); p += 4;
      }
      return function (r, c, s, px, w) {
        r *= 256; c *= 256; var o = 0, root = 0;
        for (var t = 0; t < n; t++) {
          var k = 1;
          for (var j = 0; j < d; j++) { var a = root + 4 * k; k = 2 * k + (px[((r + codes[a] * s) >> 8) * w + ((c + codes[a + 1] * s) >> 8)] <= px[((r + codes[a + 2] * s) >> 8) * w + ((c + codes[a + 3] * s) >> 8)] ? 1 : 0); }
          o += pred[L * t + k - L]; if (o <= thr[t]) return -1; root += 4 * L;
        }
        return o - thr[n - 1];
      };
    }).catch(function (e) { ready = null; throw e; }));
  }
  function turned(src, turn) {
    if (!turn) return src; var c = document.createElement("canvas"), odd = turn % 2; c.width = odd ? src.height : src.width; c.height = odd ? src.width : src.height;
    var g = c.getContext("2d"); g.translate(c.width / 2, c.height / 2); g.rotate(turn * Math.PI / 2); g.drawImage(src, -src.width / 2, -src.height / 2); return c;
  }
  function gray(src, W, H) {
    var c = document.createElement("canvas"); c.width = W; c.height = H; var g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(src, 0, 0, W, H);
    var d = g.getImageData(0, 0, W, H).data, o = new Uint8Array(W * H); for (var i = 0, j = 0; i < o.length; i++, j += 4) o[i] = (2 * d[j] + 7 * d[j + 1] + d[j + 2]) / 10; c.width = 1; return o;
  }
  function scan(run, px, W, H, lo, hi) {
    var m = Math.min(W, H), dets = [], s, r, c, q;
    for (s = Math.max(28, m * (lo || .08)); s <= m * (hi || .7); s *= 1.1) { var st = Math.max(1, s * .1 | 0), of = (s / 2 + 1) | 0; for (r = of; r <= H - of; r += st) for (c = of; c <= W - of; c += st) { q = run(r, c, s, px, W); if (q > 0) dets.push([r, c, s, q]); } }
    dets.sort(function (a, b) { return b[3] - a[3]; }); var used = [], out = [];
    dets.forEach(function (a, i) {
      if (used[i]) return; var R = 0, C = 0, Z = 0, Q = 0, n = 0;
      for (var j = i; j < dets.length; j++) { var b = dets[j], y = Math.max(0, Math.min(a[0] + a[2] / 2, b[0] + b[2] / 2) - Math.max(a[0] - a[2] / 2, b[0] - b[2] / 2)), x = Math.max(0, Math.min(a[1] + a[2] / 2, b[1] + b[2] / 2) - Math.max(a[1] - a[2] / 2, b[1] - b[2] / 2));
        if (x * y / (a[2] * a[2] + b[2] * b[2] - x * y) > .2) { used[j] = 1; R += b[0]; C += b[1]; Z += b[2]; Q += b[3]; n++; } }
      out.push({ y: R / n, x: C / n, s: Z / n, q: Q });
    });
    return out;
  }
  /* الصورة الكبيرة أوّلاً: في البطاقة صورةٌ ثانية باهتة أصغر منها، فيُؤخذ الأوضح × الأكبر */
  function find(src) {
    return boot().then(function (run) {
      var best = null;
      for (var turn = 0; turn < 4; turn++) {
        var t = turn === 0 ? 0 : [0, 1, 3, 2][turn], im = turned(src, t), k = Math.min(1, 640 / Math.max(im.width, im.height)), W = Math.round(im.width * k), H = Math.round(im.height * k);
        scan(run, gray(im, W, H), W, H).forEach(function (f) { if (f.q < 12) return; var v = f.q * f.s; if (!best || v > best.v * (best.turn === t ? 1 : 1.5)) best = { x: f.x / k, y: f.y / k, s: f.s / k, q: f.q, v: v, turn: t }; });
        if (best && best.turn === 0 && best.q > 40) break;   /* الوضع المعتاد: وجهٌ واضح ⇒ لا حاجة إلى التدوير */
      }
      return best;
    });
  }
  /* [V35.189] للكاميرا الحيّة: وجوهٌ قائمة على لوحةٍ صغيرة، الأوضح × الأكبر أوّلاً. بضع أجزاءٍ من المئة من الثانية */
  function live(cv) {
    return boot().then(function (run) { var g = cv.getContext("2d", { willReadFrequently: true }), W = cv.width, H = cv.height, d = g.getImageData(0, 0, W, H).data, px = new Uint8Array(W * H);
      for (var i = 0, j = 0; i < px.length; i++, j += 4) px[i] = (2 * d[j] + 7 * d[j + 1] + d[j + 2]) / 10;
      return { px: px, faces: scan(run, px, W, H, .16, .95).filter(function (f) { return f.q >= 12; }).sort(function (a, b) { return b.q * b.s - a.q * a.s; }) }; });
  }
  window.IDFACE = { boot: boot, find: find, turned: turned, live: live };
})();
