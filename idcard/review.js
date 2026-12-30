/* 🪪 [V35.183] مراجعة هويّة الكابتن — شاشةٌ واحدة للوحة الإدارة ولوحة الليدرز (تُحمَّل عند أوّل فتحٍ فقط).
   IDREV.open({ phone, name, admin, call(body)⇒ردّ captainId, done(حال) }). الصور تأتي من الخادم ولا تُحفظ في الجهاز، وكلّ فتحٍ مسجَّل هناك. */
(function () {
  "use strict";
  var WHY = [["blur", "الصورة غير واضحة"], ["cut", "جزءٌ من البطاقة ناقص"], ["face", "وجهه غير واضح، يُعاد وحده"], ["nid", "الرقم لا يطابق البطاقة"], ["name", "الاسم لا يطابق المسجّل"], ["not", "ليست البطاقة الوطنيّة"]];
  var CSS = ".idr{position:fixed;inset:0;z-index:99990;background:rgba(10,18,34,.55);display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:18px;font-family:'Cairo',Tahoma,sans-serif;direction:rtl;text-align:right;color:#111827}"
    + ".idr *{box-sizing:border-box}.idr-c{background:#fff;border-radius:18px;width:100%;max-width:900px;overflow:hidden}.idr button{font-family:inherit;cursor:pointer}"
    + ".idr-h{display:flex;align-items:center;gap:12px;padding:15px 18px;border-bottom:1px solid rgba(255,179,0,.22)}.idr-h>div{flex:1;min-width:0}.idr-h b{display:block;font-size:1.08rem;font-weight:800;line-height:1.5}.idr-h span{font-size:.82rem;font-weight:600;color:#64748B}"
    + ".idr-x{border:0;background:#FFF8E1;color:#334155;border-radius:99px;padding:9px 16px;font-weight:700;font-size:.86rem}"
    + ".idr-b{display:grid;grid-template-columns:1.25fr 1fr;gap:20px;padding:18px}.idr-i{display:block;width:100%;border:0;background:#111827;border-radius:14px;overflow:hidden;padding:0;margin-bottom:6px}.idr-i img{display:block;width:100%;max-height:290px;object-fit:contain}"
    + ".idr-t{font-size:.8rem;font-weight:700;color:#64748B;margin:0 0 7px}.idr-cap{font-size:.8rem;font-weight:700;color:#64748B;margin-bottom:14px}"
    + ".idr-f{display:flex;gap:14px;margin-bottom:16px}.idr-f div{text-align:center;font-size:.78rem;font-weight:700;color:#64748B}.idr-f img{display:block;width:92px;height:92px;border-radius:50%;object-fit:cover;background:#FFF8E1;margin-bottom:5px}"
    + ".idr-me{display:flex;gap:14px;align-items:center;margin-bottom:14px}.idr-me button{border:0;padding:0;background:none;flex:none}.idr-me img{display:block;width:132px;height:132px;border-radius:20px;object-fit:cover;background:#E6EBF2}.idr-me b{display:block;font-size:1rem;font-weight:800}.idr-me span{font-size:.84rem;font-weight:600;color:#64748B;line-height:1.7}"
    + ".idr-n{font-size:1.45rem;font-weight:800;letter-spacing:1.5px;direction:ltr;text-align:right;line-height:1.4}.idr-k{font-size:.88rem;font-weight:600;color:#334155;line-height:1.9;margin-bottom:10px}.idr-k b{font-weight:800;color:#111827}"
    + ".idr-m{border-radius:12px;padding:10px 13px;font-size:.86rem;font-weight:700;line-height:1.7;margin-bottom:11px}.idr-m.g{background:#EAF8F1;color:#0B7F4F}.idr-m.w{background:#FEF5E7;color:#8F4A00}.idr-m.r{background:#FDF0F0;color:#B4232A}"
    + ".idr-ck{display:flex;gap:10px;align-items:flex-start;font-size:.88rem;font-weight:700;margin-bottom:12px;color:#334155}.idr-ck input{width:22px;height:22px;flex:none}"
    + ".idr-a button{display:block;width:100%;border-radius:12px;padding:13px;font-size:.95rem;font-weight:800;border:1px solid rgba(255,179,0,.22);background:#fff;color:#111827;margin-bottom:8px;min-height:46px}.idr-a .ok{background:#059669;border-color:#059669;color:#fff}.idr-a .bad{color:#B4232A}.idr-a button:disabled{opacity:.5;cursor:default}"
    + ".idr-w{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:4px}.idr-w button{margin:0;font-size:.84rem;padding:11px 8px}.idr-l{border-top:1px solid rgba(255,179,0,.22);padding:13px 18px;font-size:.8rem;font-weight:600;color:#64748B;line-height:1.9}.idr-l b{color:#334155}"
    + ".idr-s{padding:56px 18px;text-align:center;font-weight:700;color:#64748B}.idr-z{position:fixed;inset:0;z-index:99995;background:#111827;overflow:auto;display:flex}.idr-z img{margin:auto;max-width:none;width:min(1500px,200vw)}"
    + "@media(max-width:720px){.idr{padding:0}.idr-c{border-radius:0;min-height:100%}.idr-b{grid-template-columns:1fr;gap:6px}}";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function pic(u) { return /^(data:image\/jpeg;base64,[A-Za-z0-9+\/=]+|https:\/\/firebasestorage\.googleapis\.com\/[^"'<>\s]+)$/.test(String(u || "")) ? u : ""; }
  function dmy(s) { return /^\d{4}-\d\d-\d\d$/.test(s || "") ? s.split("-").reverse().join("/") : ""; }
  function when(t) { try { return new Date(t).toLocaleString("ar-IQ-u-nu-latn", { day: "numeric", month: "numeric", hour: "numeric", minute: "2-digit" }); } catch (e) { return ""; } }
  function age(d) { var b = new Date(d), n = new Date(), a = n.getFullYear() - b.getFullYear(); if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--; return a; }
  var ov = null;
  function close() { if (ov) { ov.remove(); ov = null; document.removeEventListener("keydown", key); } }
  function key(e) { if (e.key !== "Escape") return; var z = document.querySelector(".idr-z"); if (z) z.remove(); else close(); }
  function zoom(u) { var z = document.createElement("div"); z.className = "idr-z"; z.innerHTML = '<img alt="" src="' + u + '">'; z.onclick = function () { z.remove(); }; document.body.appendChild(z); }

  function open(o) {
    close(); if (!document.getElementById("idrCss")) { var s = document.createElement("style"); s.id = "idrCss"; s.textContent = CSS; document.head.appendChild(s); }
    ov = document.createElement("div"); ov.className = "idr"; var me = ov, busy = false;
    ov.innerHTML = '<div class="idr-c" role="dialog" aria-modal="true" aria-label="الهويّة الوطنيّة"><div class="idr-h"><div><b>' + esc(o.name || "هويّة الكابتن") + '</b><span dir="ltr">0' + esc(o.phone) + '</span></div><button type="button" class="idr-x">إغلاق</button></div><div class="idr-r"><div class="idr-s">جارٍ فتح الهويّة…</div></div></div>';
    ov.querySelector(".idr-x").onclick = close; ov.onclick = function (e) { if (e.target === me && !busy) close(); };
    document.body.appendChild(ov); document.addEventListener("keydown", key);
    var R = ov.querySelector(".idr-r"), q = function (x) { return R.querySelector(x); };
    function fail(m) { R.innerHTML = '<div class="idr-s">' + esc(m) + "</div>"; }
    o.call({ action: "view", phone: o.phone }).then(function (d) { if (me !== ov) return; if (!d || !d.success) return fail((d && d.msg) || "تعذّر فتح الهويّة. أعد المحاولة."); paint(d); }, function () { if (me === ov) fail("انقطع الاتّصال. أغلق النافذة وأعد المحاولة."); });

    function paint(d) {
      var can = o.admin || d.new, st = (d.st && d.st.s) || "", typed = d.how !== "mrz", today = new Date().toISOString().slice(0, 10), old = pic(d.old) || pic(d.cur), a = d.dob ? age(d.dob) : 0, h = "";
      if (d.name) me.querySelector(".idr-h b").textContent = d.name;
      if (st === "ok") h += '<div class="idr-m g">هويّته موثّقة' + (d.by ? "، وثّقها " + esc(d.by) : "") + "</div>";
      if (st === "sent" && !can) h += '<div class="idr-m w">لم تُراجَع بعد. توثيقها للإدارة، وأنت تراها فقط.</div>';   /* [V35.193] الليدر يرى الكابتن القديم ولا يوثّقه */
      if (st === "bad") h += '<div class="idr-m w">طُلب منه تصويرٌ جديد: ' + esc(d.st.w || "") + "</div>";
      if (d.dup) h += '<div class="idr-m r">هذه الهويّة مسجّلةٌ لحسابٍ آخر' + (d.dup.phone ? ": " + esc(d.dup.name || "") + ' <span dir="ltr">0' + esc(d.dup.phone) + "</span>" : "") + (d.dup.off ? ". ذلك الحساب محظورٌ أو محذوف." : ".") + (o.admin ? "" : " راجع الإدارة.") + "</div>";
      if (a && a < 18) h += '<div class="idr-m r">عمره في البطاقة ' + a + " سنة، أقلّ من 18.</div>";
      h += pic(d.me) ? '<div class="idr-me"><button type="button"><img alt="صورة وجهه" src="' + pic(d.me) + '"></button><div><b>صورته في التطبيق</b><span>صوّرها بهاتفه. هكذا يراه المطعم والليدر. اضغطها لتكبيرها.</span></div></div>'
        : d.keep ? (pic(d.cur) ? '<div class="idr-me"><button type="button"><img alt="صورته الحاليّة" src="' + pic(d.cur) + '"></button><div><b>صورته في التطبيق</b><span>صورته الحاليّة تبقى كما هي. قارن وجهه بالبطاقة.</span></div></div>' : "")
        : '<div class="idr-m w">لم يصوّر وجهه بعد. يطلبها منه تطبيقه وحدها، وتبقى صورته الحاليّة حتى يرسلها.</div>';
      h += '<p class="idr-t">الرقم الوطنيّ</p><div class="idr-n">' + esc(String(d.nid).replace(/(\d{4})(?=\d)/g, "$1 ")) + "</div>"
        + '<div class="idr-m ' + (typed ? 'w">كتبه الكابتن بيده. قارنه رقماً رقماً بالبطاقة.' : 'g">قرأه الهاتف من البطاقة وتطابق مع أرقام التحقّق فيها.') + "</div>"
        + '<div class="idr-k">' + (d.nm ? "الاسم في البطاقة: <b>" + esc(d.nm) + "</b><br>" : "") + "الاسم المسجّل عندنا: <b>" + esc(d.name || "بلا اسم") + "</b>" + (d.sex ? "<br>الجنس: <b>" + (d.sex === "F" ? "أنثى" : "ذكر") + "</b>" : "") + (d.card ? '<br>رقم البطاقة: <b dir="ltr">' + esc(d.card) + "</b>" : "") + (d.dob ? "<br>تاريخ الميلاد: <b>" + dmy(d.dob) + "</b>" : "") + (d.exp ? "<br>صالحة حتى: <b>" + dmy(d.exp) + "</b>" + (d.exp < today ? " (منتهية)" : "") : "") + "</div>"
        + (d.nmHow === "edit" ? '<div class="idr-m w">عدّل اسمه بيده. قرأ الهاتف: «' + esc(d.nr) + "». قارنه بالبطاقة.</div>" : d.nmHow === "typed" ? '<div class="idr-m w">كتب اسمه بيده. قارنه بالبطاقة.</div>' : "")
        + (d.nm && !d.nmSame ? '<div class="idr-m w">اسمه المسجّل عندنا يختلف عن البطاقة.</div>' : "")
        + '<div class="idr-f">' + (pic(d.face) ? '<div><img alt="" src="' + pic(d.face) + '">وجهه من البطاقة</div>' : "") + (old && !(d.keep && !d.old) ? '<div><img alt="" src="' + old + '">' + (d.old ? "صورته السابقة" : "صورته الحاليّة") + "</div>" : "") + "</div>";
      if (st === "sent" && can) h += (typed ? '<label class="idr-ck"><input type="checkbox" class="idr-t1"><span>قارنتُ الرقم بالبطاقة وهو مطابق</span></label>' : "")
        + '<div class="idr-a"><button type="button" class="ok"' + (typed || (d.dup && !o.admin) ? " disabled" : "") + ">" + (d.dup ? "انقل الهويّة إلى هذا الحساب" : (d.me ? "مطابقة، وثّق الهويّة والصورة" : "مطابقة، وثّق الهويّة")) + '</button><button type="button" class="bad">أعد التصوير</button></div>';
      else if (st === "ok" && o.admin) h += '<div class="idr-a"><button type="button" class="bad">ألغِ التوثيق واطلب تصويراً جديداً</button></div>';
      var card = function (u, t) { return pic(u) ? '<button type="button" class="idr-i"><img alt="' + t + '" src="' + pic(u) + '"></button><div class="idr-cap">' + t + "، اضغط الصورة لتكبيرها</div>" : '<div class="idr-m r">' + t + ": الصورة غير موجودة</div>"; };
      R.innerHTML = '<div class="idr-b"><div>' + card(d.front, "وجه البطاقة") + card(d.back, "ظهر البطاقة") + '</div><div class="idr-d">' + h + "</div></div>"
        + (d.log && d.log.length ? '<div class="idr-l"><b>سجلّ هذه الهويّة</b><br>' + d.log.map(function (x) { return esc(when(x.at)) + "، " + esc(x.w) + ": " + esc(x.a); }).join("<br>") + "</div>" : "");
      R.querySelectorAll(".idr-i").forEach(function (b) { b.onclick = function () { zoom(b.firstChild.src); }; });
      if (q(".idr-me button")) q(".idr-me button").onclick = function () { zoom(d.me || pic(d.cur)); };
      var ok = q(".idr-a .ok"), bad = q(".idr-a .bad"), ck = q(".idr-t1");
      if (ck) ck.onchange = function () { ok.disabled = !ck.checked || (d.dup && !o.admin); };
      if (ok) ok.onclick = function () {
        if (!confirm(d.dup ? "نقل الهويّة من الحساب 0" + d.dup.phone + " إلى حساب «" + d.name + "»؟\nالحساب الآخر يصير بلا هويّة." : "توثيق هويّة «" + d.name + "»؟" + (d.me ? "\nوتصير صورة وجهه صورته في التطبيق وعند المطعم." : ""))) return;
        act({ action: "ok", phone: o.phone, move: !!d.dup }, "ok", "وُثّقت هويّة " + d.name);
      };
      if (bad) bad.onclick = function () {
        q(".idr-a").innerHTML = '<p class="idr-t">ما السبب؟ يصل الكابتن فوراً ليصلحه.</p><div class="idr-w">' + WHY.map(function (w) { return '<button type="button" data-w="' + w[0] + '">' + w[1] + "</button>"; }).join("") + "</div>";
        q(".idr-w").onclick = function (e) { var w = e.target.getAttribute("data-w"); if (w) act({ action: "bad", phone: o.phone, why: w }, "bad", "طُلب من " + d.name + " تصويرٌ جديد"); };
      };
    }
    function act(body, s, msg) {
      if (busy) return; busy = true; R.querySelectorAll(".idr-d button").forEach(function (b) { b.disabled = true; });
      o.call(body).then(function (d) {
        busy = false; if (!d || !d.success) { alert((d && d.msg) || "لم يُحفظ. أعد المحاولة."); if (me === ov) open(o); return; }
        if (me === ov) close(); try { o.done(s, msg, d); } catch (e) { console.warn("idrev:", e); }
      }, function () { busy = false; alert("انقطع الاتّصال ولم نعرف هل حُفظ. ستُفتح الهويّة من جديد لترى حالها."); if (me === ov) open(o); });
    }
  }
  window.IDREV = { open: open, close: close };
})();
