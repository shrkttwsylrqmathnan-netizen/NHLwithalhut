/* 🪪 [V35.185] الاسم العربيّ من وجه البطاقة على هاتف الكابتن نفسه — المالك 22-12: «تسجيل الحساب كاملاً يتمّ آليّاً من استخراج اسم الكابتن وكافة معلوماته».
   الأسطر في البطاقة ثابتة: «الاسم / ناو : …» ثمّ الأب، الجد، اللقب، الأم، جدّ الأمّ. الوجه (face.js) مرساةٌ لمكانها.
   عدّة قراءاتٍ بأحجامٍ مختلفة وتصويتٌ بينها: ما اتّفقت عليه قراءتان «أكيد»، والباقي يراجعه صاحبه. لا صورة تخرج من الهاتف.
   ملفّ الحروف: @tesseract.js-data/ara 1.0.0 (4.0.0، tessdata_fast) — رخصة Apache-2.0 كالإنجليزيّ (LICENSE-tesseract.txt). */
(function (root) {
  "use strict";
  /* للمقارنة وحدها: أشكال الألف والياء والهاء واحدة */
  function norm(s) { return String(s == null ? "" : s).normalize("NFKC").replace(/[\u064B-\u065F\u0670\u0640\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").replace(/[أإآٱ]/g, "ا").replace(/[ىیې]/g, "ي").replace(/[ةەۀ]/g, "ه").replace(/[کڪ]/g, "ك").replace(/پ/g, "ب"); }
  function lev(a, b) { var m = a.length, n = b.length, p = [], i, j, q, t; for (j = 0; j <= n; j++) p[j] = j; for (i = 1; i <= m; i++) { q = p[0]; p[0] = i; for (j = 1; j <= n; j++) { t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, q + (a[i - 1] === b[j - 1] ? 0 : 1)); q = t; } } return p[n]; }
  var LAB = [["n", "الاسم", "ناو"], ["f", "الاب", "باوك"], ["g", "الجد", "بابير"], ["s", "اللقب", "نازناو"], ["m", "الام", "دايك"], ["x", "الجنس", "رهكهز"]];
  /* الاسم كما يُحفظ: حروفٌ عربيّة ومسافات وحدها. ولا «أ/إ» تُغيَّر: تُكتب كما في البطاقة */
  function clean(s) { return String(s == null ? "" : s).normalize("NFKC").replace(/[\u064B-\u065F\u0670\u0640\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").replace(/ی/g, "ي").replace(/ک/g, "ك").replace(/[^\u0621-\u064A\u067E\u0686\u0695\u0698\u06A4\u06AF\u06B5\u06C6\u06CC\u06CE\u06D5\s]/g, " ").replace(/\s+/g, " ").trim(); }
  /* سطرٌ ⇒ { k: أيّ حقل, v: قيمته } أو null. العنوان عربيٌّ وكرديّ معاً: «الأب» و«الأم» بينهما حرفٌ واحد، والكرديّ يفصل */
  function line(l) {
    var t = norm(l), w = t.split(/[^\u0621-\u06D5]+/).filter(Boolean); if (!w.length) return null;
    var best = null, two = 9;
    for (var at = 0; at < Math.min(2, w.length); at++) LAB.forEach(function (L) {   /* قد يسبق العنوانَ حرفٌ زائد من حافّة البطاقة */
      var a = lev(w[at], L[1]), b = w[at + 1] ? lev(w[at + 1], L[2]) : L[2].length, ar = a <= (L[1].length > 4 ? 2 : 1), ku = b <= (L[2].length > 4 ? 2 : 1);
      if (!ar || (!ku && a > 0)) return; var q = a * 2 + (ku ? b : 1.5);
      if (!best || q < best.q) { if (best && best.k !== L[0]) two = best.q; best = { k: L[0], q: q, at: at, ku: ku }; } else if (best.k !== L[0]) two = Math.min(two, q);
    });
    if (!best || two - best.q < .5) return null;
    var c = Math.max(l.lastIndexOf(":"), l.lastIndexOf("؛"), l.lastIndexOf("："), l.lastIndexOf("<")), v = clean(c > 0 ? l.slice(c + 1) : clean(l).split(" ").slice(best.at + (best.ku ? 2 : 1)).join(" "));
    v = v.split(" ").filter(function (x) { return x.length > 1; }).slice(0, 3).join(" ");
    return { k: best.k, v: v };
  }
  /* نصّ قراءةٍ واحدة ⇒ الحقول. «الجد» مرّتان: الأولى جدّه، والتي بعد «الأم» جدّ أمّه */
  function fields(text) {
    var o = {}, seenM = false;
    String(text || "").split("\n").forEach(function (l) { var r = line(l); if (!r) return; var k = r.k; if (k === "m" || k === "s") seenM = seenM || k === "m" || !!o.g; if (k === "g" && (seenM || o.g !== undefined)) k = "mg"; if (o[k] === undefined) o[k] = r.v; });
    return o;
  }
  /* تصويت: أكثر قراءةٍ تكراراً لكلّ حقل */
  function vote(all) {
    var out = {}, sure = {};
    ["n", "f", "g", "s", "m", "mg"].forEach(function (k) {
      var c = {}, top = ""; all.forEach(function (o, i) { var v = o[k]; if (!v) return; var h = norm(v); (c[h] = c[h] || { n: 0, v: v, i: i }).n++; });
      Object.keys(c).forEach(function (h) { if (!top || c[h].n > c[top].n) top = h; });
      out[k] = top ? c[top].v : ""; sure[k] = !!top && c[top].n >= 2 && Object.keys(c).every(function (h) { return h === top || c[h].n < c[top].n; });
    });
    return { n: out.n, f: out.f, g: out.g, s: out.s, m: out.m, mg: out.mg, full: [out.n, out.f, out.g].filter(Boolean).join(" "), whole: !!(out.n && out.f && out.g), sure: sure.n && sure.f && sure.g };
  }
  var worker = null, booting = null;
  function boot() {
    if (worker) return Promise.resolve(worker);
    if (!booting) booting = root.IDOCR.make("ara").then(function (w) { return w.setParameters({ tessedit_pageseg_mode: "6", preserve_interword_spaces: "1" }).then(function () { worker = w; return w; }); }).catch(function (e) { booting = null; throw e; });
    return booting;
  }
  function stop() { var w = worker; worker = null; booting = null; if (w) try { w.terminate(); } catch (e) {} }
  /* [عرض القراءة، نمط الصفحة، ميلٌ إضافيّ] */
  var PASS = [[1300, "6", 0], [1000, "6", 0], [1150, "6", .7], [1300, "4", 0], [1150, "6", -.7], [1000, "4", 0], [1500, "6", 0]];
  /* src: الصورة · f: الوجه من IDFACE.find بعد التدوير {x,y,s} */
  function read(src, f, opt) {
    opt = opt || {}; var t0 = Date.now(), all = [], i = 0, lim = opt.ms || 20000;
    if (!f) return Promise.resolve(Object.assign(vote([]), { ms: 0, p: 0 }));
    var W = src.width, H = src.height, x0 = f.x + .5 * f.s, x1 = Math.min(W, f.x + 4.1 * f.s), y0 = Math.max(0, f.y - 1.6 * f.s), y1 = Math.min(H, f.y + 1.6 * f.s), w = x1 - x0, h = y1 - y0;
    return boot().then(function (eng) {
      var box = root.IDOCR.crop(src, x0 + w / 2, y0 + h / 2, w, h, 0, 700, 1), a = root.IDOCR.skew(box, box.width, box.height); box.width = 1;
      function step() {
        var r = vote(all); if (all.length >= 2 && r.sure || i >= PASS.length || Date.now() - t0 > lim) return Object.assign(r, { ms: Date.now() - t0, p: i, deg: a });
        var p = PASS[i++], c = root.IDOCR.crop(src, x0 + w / 2, y0 + h / 2, w, h, a + p[2], p[0], 1);
        return eng.setParameters({ tessedit_pageseg_mode: p[1] }).then(function () { return eng.recognize(c); }).then(function (o) { c.width = 1; all.push(fields(o.data.text)); if (opt.tap) opt.tap(o.data.text); return step(); });
      }
      return step();
    });
  }
  var api = { norm: norm, lev: lev, clean: clean, line: line, fields: fields, vote: vote, boot: boot, stop: stop, read: read };
  root.IDNAME = api; if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
