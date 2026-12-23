/* 🪪 [V35.183] قراءة ظهر البطاقة على هاتف الكابتن نفسه (tesseract.js من هذا المجلّد): لا صورة تخرج إلى أيّ خدمة قراءة.
   يُحمَّل المحرّك مرّةً (~٦ م.ب يحفظها المتصفّح) ويُغلق بعد القراءة ليعيد الذاكرة. */
(function (root) {
  "use strict";
  var BASE = new URL(".", document.currentScript.src).href, worker = null, booting = null;
  /* هل يدعم المتصفّح SIMD؟ (وحدة wasm صغيرة فيها i8x16.splat) */
  function simd() { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } }
  /* محرّكٌ للغة: eng للأسطر المرمّزة · ara للاسم (name.js) */
  function make(lang) {
    return root.Tesseract.createWorker(lang, 1, {
      workerPath: BASE + "worker.min.js", workerBlobURL: false, langPath: BASE.replace(/\/$/, ""), gzip: true, cacheMethod: "none",
      corePath: BASE + (simd() ? "tesseract-core-simd-lstm.wasm.js" : "tesseract-core-lstm.wasm.js"), logger: function () {}, errorHandler: function () {}
    });
  }
  function boot() {
    if (worker) return Promise.resolve(worker);
    if (!booting) booting = make("eng").then(function (w) {
      return w.setParameters({ tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<", tessedit_pageseg_mode: "6", load_system_dawg: "0", load_freq_dawg: "0", preserve_interword_spaces: "0" }).then(function () { worker = w; return w; });
    }).catch(function (e) { booting = null; throw e; });
    return booting;
  }
  function stop() { var w = worker; worker = null; booting = null; if (w) try { w.terminate(); } catch (e) {} }
  /* ميل البطاقة: أسطر النصّ المستوية تعطي صفوفاً حادّة التباين ⇒ الزاوية التي يبلغ فيها تباين مجاميع الصفوف أقصاه (صورةٌ مصغّرة، بضع أجزاءٍ من الثانية) */
  function skew(img, W, H) {
    var w = 420, h = Math.max(1, Math.round(w * H / W)), c = document.createElement("canvas"), g, p, e = new Float32Array(w * h), x, y, best = 0, top = -1;
    c.width = w; c.height = h; g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H, 0, 0, w, h); p = g.getImageData(0, 0, w, h).data;
    for (y = 0; y < h; y++) for (x = 1; x < w; x++) { var i = (y * w + x) * 4; e[y * w + x] = Math.min(60, Math.abs(p[i + 1] - p[i - 3])); }
    function score(a) {
      var t = Math.tan(a * Math.PI / 180), r = new Float32Array(h + 1), n = 0, d, m = 0;
      for (y = 0; y < h; y++) for (x = 1; x < w; x += 2) { d = Math.round(y - (x - w / 2) * t); if (d >= 0 && d < h) r[d] += e[y * w + x]; }
      for (d = 1; d < h; d++) { m = r[d] - r[d - 1]; n += m * m; }
      return n;
    }
    for (var a = -10; a <= 10; a += 1) { var q = score(a); if (q > top) { top = q; best = a; } }
    for (var b = best - .75; b <= best + .75; b += .25) { var z = score(b); if (z > top) { top = z; best = b; } }
    c.width = c.height = 1; return best;
  }
  /* الصورة مستويةً: تُدار بقدر الميل مرّةً واحدة ثمّ تُقصّ منها كلّ المحاولات */
  function level(img, W, H, a) {
    if (Math.abs(a) < .4) return img;
    var c = document.createElement("canvas"), g; c.width = W; c.height = H; g = c.getContext("2d"); g.fillStyle = "#888"; g.fillRect(0, 0, W, H);
    g.translate(W / 2, H / 2); g.rotate(-a * Math.PI / 180); g.drawImage(img, 0, 0, W, H, -W / 2, -H / 2, W, H); return c;
  }
  /* مستطيلٌ من الصورة (مركزه وبعداه وميله بالدرجات) ⇒ رماديٌّ مشدود التباين بعرض ثابت */
  function crop(img, cx, cy, w, h, deg, outW) {
    var c = document.createElement("canvas"), g, k = outW / w;
    c.width = outW; c.height = Math.max(1, Math.round(h * k)); g = c.getContext("2d", { willReadFrequently: true });
    g.fillStyle = "#888"; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = "high";
    g.translate(c.width / 2, c.height / 2); g.scale(k, k); g.rotate(-deg * Math.PI / 180); g.drawImage(img, -cx, -cy);
    var d = g.getImageData(0, 0, c.width, c.height), p = d.data, hs = new Uint32Array(256), i, v, n = p.length / 4, a = 0, lo = 0, hi = 255;
    for (i = 0; i < p.length; i += 4) { v = (p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8; p[i] = v; hs[v]++; }
    for (a = 0; lo < 255 && (a += hs[lo]) < n * .01;) lo++;
    for (a = 0; hi > 0 && (a += hs[hi]) < n * .25;) hi--;
    if (hi - lo < 40) { lo = 0; hi = 255; }
    for (i = 0; i < p.length; i += 4) { v = (p[i] - lo) * 255 / (hi - lo); p[i] = p[i + 1] = p[i + 2] = v < 0 ? 0 : v > 255 ? 255 : v; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(d, 0, 0); return c;
  }
  /* أين الأسطر الثلاثة؟ سطرٌ طويلٌ بلا فراغات فيه حشو أو يبدأ كسطر بطاقةٍ عراقيّة ⇒ إحاطتها وميلها في إحداثيّات القصّة */
  var LOOK = /<{2,}|^[A-Z0-9]?[I1LT][D0OQ][I1LT][RPKA]|^[A-Z0-9]{6,8}[MF][A-Z0-9]{7}[I1LT][RPKA]/;
  function find(data) {
    var L = [], x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0, sl = [], hh = 0;
    (data.blocks || []).forEach(function (b) { (b.paragraphs || []).forEach(function (p) { (p.lines || []).forEach(function (l) { L.push(l); }); }); });
    L = L.filter(function (l) { var t = String(l.text || "").toUpperCase().replace(/[^A-Z0-9<]/g, ""); return t.length >= 18 && LOOK.test(t); });
    if (!L.length) return null;
    L.forEach(function (l) { var b = l.bbox, q = l.baseline; x0 = Math.min(x0, b.x0); y0 = Math.min(y0, b.y0); x1 = Math.max(x1, b.x1); y1 = Math.max(y1, b.y1); hh = Math.max(hh, b.y1 - b.y0); if (q && q.x1 - q.x0 > 100) sl.push((q.y1 - q.y0) / (q.x1 - q.x0)); });
    sl.sort(function (a, b) { return a - b; });
    if (L.length < 3) { y0 -= hh * 2.2 * (3 - L.length); y1 += hh * 2.2 * (3 - L.length); }   /* سطرٌ لم يُرَ ⇒ جاره فوقه أو تحته */
    return { x0: x0, y0: y0 - hh * .7, x1: x1, y1: y1 + hh * .7, deg: sl.length ? Math.atan(sl[sl.length >> 1]) * 180 / Math.PI : 0 };
  }
  /* نظرةٌ واسعة تجد الأسطر، ثمّ قصّةٌ ضيّقة مستوية حولها بأحجامٍ مختلفة. في الصورة الطوليّة تقع البطاقة وسط الإطار لا أسفله.
     كلّ نظرة: [بداية، نهاية (من الارتفاع)، دوران، عرض القراءة]. يتوقّف عند أوّل قراءةٍ صحّت أرقام تحقّقها */
  var WIDE = [[.55, 1, 0, 1300], [.4, 1, 0, 1000], [0, 1, 0, 1500], [.55, 1, 180, 1300], [0, 1, 180, 1500], [0, 1, 90, 1500], [0, 1, 270, 1500]],
    TALL = [[.4, .75, 0, 1300], [0, 1, 0, 1400], [.4, .75, 180, 1300], [0, 1, 90, 1500], [0, 1, 270, 1500], [0, 1, 180, 1400]],
    NEAR = [[1300, 0], [1000, 0], [1600, 0], [1150, .7], [1150, -.7], [850, 0]];
  function read(img, W, H, opt) {
    opt = opt || {}; var t0 = Date.now(), guess = null, all = "", n = 0, limit = opt.ms || 30000, log = [], T = H > W * 1.05 ? TALL : WIDE;
    function late() { return Date.now() - t0 > limit; }
    function out(r) { return { r: r, n: n, ms: Date.now() - t0, log: log }; }
    return boot().then(function (w) {
      var a = skew(img, W, H), k = 0; img = level(img, W, H, a); log.push("skew " + a);
      function one(c, wide) {
        n++; return w.recognize(c, {}, { text: true, blocks: !!wide }).then(function (o) {
          all += "\n" + o.data.text; if (opt.debug) log.push(o.data.text);   /* سطرٌ صحّ في محاولة وسطرٌ في أخرى ⇒ يُجمعان، والتحقّق حَكَم */
          c.width = c.height = 1; var r = root.MRZ.parse(all); if (r && !r.ok) guess = guess || r;
          return { r: r && r.ok ? r : null, at: wide ? find(o.data) : null };
        });
      }
      function look() {
        if (k >= T.length || late()) return out(guess);
        var t = T[k++], rot = t[2], q = rot % 180 !== 0, fw = q ? H : W, full = q ? W : H, fh = full * (t[1] - t[0]), z = t[3] / fw,
          r = rot * Math.PI / 180, mid = ((t[0] + t[1]) / 2 - .5) * full, cx = W / 2 + mid * Math.sin(r), cy = H / 2 + mid * Math.cos(r);   /* مركز القصّة بعد الدوران ⇒ في الصورة */
        return one(crop(img, cx, cy, fw, fh, -rot, t[3]), true).then(function (o) {
          if (o.r) return out(o.r); if (!o.at) return look();
          var b = o.at, bw = (b.x1 - b.x0) / z * 1.05, bh = (b.y1 - b.y0) / z, u = ((b.x0 + b.x1) / 2 / z - fw / 2), v = ((b.y0 + b.y1) / 2 / z - fh / 2),
            x = cx + u * Math.cos(r) + v * Math.sin(r), y = cy - u * Math.sin(r) + v * Math.cos(r), m = 0;
          log.push("near " + rot + " " + b.deg.toFixed(1));
          function near() {
            if (m >= NEAR.length || late()) return look();
            var e = NEAR[m++]; return one(crop(img, x, y, bw, bh, b.deg + e[1] - rot, e[0]), false).then(function (o2) { return o2.r ? out(o2.r) : near(); });
          }
          return near();
        });
      }
      return look();
    });
  }
  root.IDOCR = { boot: boot, read: read, stop: stop, simd: simd, make: make, crop: crop, skew: skew };
})(window);
