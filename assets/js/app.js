/* ==========================================================
   تشغيل الصفحة، مش محتاج تعدّل هنا. عدّل في config.js
   ========================================================== */
(function () {
  "use strict";

  var C = window.SITE_CONFIG || {};
  var brand = C.brand || {};
  var contact = C.contact || {};
  var colours = C.colors || {};
  var months = C.months || [];
  var tiers = C.tiers || [];
  var packages = C.packages || [];
  var trust = C.trust || {};
  var hero = C.hero || {};
  var faq = C.faq || [];
  var WA_NUMBER = String(contact.whatsapp || "").replace(/\D/g, "");
  /* liveContact:false = وضع النموذج: مفيش فتح واتساب ولا إرسال لأي مكان */
  var LIVE = C.liveContact === true;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var num = function (n) { return Number(n).toLocaleString("en-US"); };
  var pkgPlural = function (n) {
    if (n === 1) return "باقة واحدة";
    if (n === 2) return "باقتان";
    if (n >= 3 && n <= 10) return n + " باقات";
    return n + " باقة";
  };
  var rtlOrigin = document.documentElement.dir === "rtl" ? "right center" : "left center";

  /* ---------- colours from config ---------- */
  var colourMap = { ink: "--ink", deep: "--deep", brass: "--brass", sand: "--sand", paper: "--paper", muted: "--muted" };
  Object.keys(colourMap).forEach(function (k) {
    if (colours[k]) document.documentElement.style.setProperty(colourMap[k], colours[k]);
  });
  if (colours.ink) {
    var theme = $('meta[name="theme-color"]');
    if (theme) theme.setAttribute("content", colours.ink);
  }

  /* ---------- labels ---------- */
  function tierOf(id) { return tiers.filter(function (t) { return t.id === id; })[0] || { id: id, label: id }; }
  function monthOf(id) { return months.filter(function (m) { return m.id === id; })[0] || { id: id, label: id, hint: "" }; }
  function monthText(id) {
    var m = monthOf(id);
    return m.hint ? m.label + " (" + m.hint + ")" : m.label;
  }

  /* ---------- demo notice ----------
     علامة النموذج: شريط فوق الهيدر + شيب صغير جوه الهيدر الثابت
     عشان الصفحة تفضل واضحة إنها نموذج ولو حد سكرول لتحت.
  ------------------------------------ */
  var demo = C.demo || {};
  var demoOff = demo.show === false;
  var demoBar = $("#demoBar");
  if (demoBar) {
    if (demoOff) {
      demoBar.parentNode.removeChild(demoBar);
    } else {
      demoBar.innerHTML =
        '<span class="demobar__badge">' + esc(demo.badge || "صفحة تجريبية (نموذج)") + "</span>" +
        (demo.text ? '<span class="demobar__text">' + esc(demo.text) + "</span>" : "");
    }
  }
  var demoPreviewLine = $("#demoPreviewLine");
  if (demoPreviewLine) {
    if (LIVE) {
      demoPreviewLine.parentNode.removeChild(demoPreviewLine);
    } else {
      demoPreviewLine.textContent = demo.previewLine || "";
    }
  }
  var demoChip = $("#demoChip");
  if (demoChip) {
    if (demoOff) {
      demoChip.parentNode.removeChild(demoChip);
    } else {
      demoChip.textContent = demo.chip || "نموذج";
    }
  }

  /* ---------- brand lockup ---------- */
  function lockup(size) {
    var initial = (brand.name || "?").trim().charAt(0);
    var mark = brand.logoUrl
      ? '<span class="brand__mark"><img src="' + esc(brand.logoUrl) + '" alt="' + esc(brand.name) + '"></span>'
      : '<span class="brand__mark" aria-hidden="true">' + esc(initial) + "</span>";
    return (
      mark +
      '<span class="brand__name">' + esc(brand.name || "") +
      (brand.suffix ? '<span class="brand__suffix">' + esc(brand.suffix) + "</span>" : "") +
      "</span>"
    );
  }
  $("#brandLockup").innerHTML = lockup();

  /* ---------- head ---------- */
  document.title = (brand.name || "") + ": باقات العمرة";
  if (brand.tagline) {
    var desc = $('meta[name="description"]');
    if (desc) desc.setAttribute("content", brand.tagline);
  }

  /* ---------- hero ---------- */
  var hl = $("#heroHeadline");
  (hero.headline || []).forEach(function (line) {
    var wrap = document.createElement("span");
    wrap.className = "ln";
    var inner = document.createElement("span");
    inner.textContent = line;
    wrap.appendChild(inner);
    hl.appendChild(wrap);
  });
  $("#heroLede").textContent = hero.lede || "";
  $("#heroPrimary").textContent = hero.primaryCta || "شوف الباقات";
  $("#heroSecondary").textContent = hero.secondaryCta || "اسأل على واتساب";

  var stats = [];
  if (trust.years) stats.push([trust.years, "سنة خبرة في العمرة"]);
  if (trust.pilgrims) stats.push([trust.pilgrims, "معتمر معانا"]);
  if (trust.rating) stats.push([trust.rating, "تقييم جوجل"]);
  $("#heroStats").innerHTML = stats.map(function (s) {
    return "<div><dt>" + esc(s[1]) + "</dt><dd class=\"num\">" + esc(s[0]) + "</dd></div>";
  }).join("");

  /* ---------- nearest package card in the hero ---------- */
  var feature = packages[0];
  if (feature) {
    var pct = Math.min(100, Math.round((feature.distance / 1500) * 100));
    $("#heroFeature").innerHTML =
      '<p class="feature__k">أقرب رحلة</p>' +
      '<h3 class="feature__t">' + esc(feature.title) + "</h3>" +
      '<p class="feature__h">' + esc(feature.hotel) + " · " + num(feature.distance) + " م من الحرم · " +
        esc(feature.nights) + " ليال</p>" +
      '<p class="feature__p"><b class="num">' + num(feature.price) + '</b><span>جنيه / الفرد</span></p>' +
      '<a class="feature__go" href="#packages" data-feature-pkg="' + esc(feature.id) + '">شوف تفاصيلها ←</a>';
  } else {
    $("#heroFeature").style.display = "none";
  }

  /* ---------- filters ---------- */
  var state = { tier: "all", month: "all" };

  function chipsHtml(items, current, withHint) {
    var all = '<button type="button" class="chip" data-value="all" aria-pressed="' + (current === "all") + '">الكل</button>';
    return all + items.map(function (it) {
      return '<button type="button" class="chip" data-value="' + esc(it.id) + '" aria-pressed="' + (current === it.id) + '">' +
        esc(it.label) + (withHint && it.hint ? "<small>" + esc(it.hint) + "</small>" : "") +
        "</button>";
    }).join("");
  }

  var tierChips = $("#tierChips");
  var monthChips = $("#monthChips");

  tierChips.insertAdjacentHTML("beforebegin", '<span class="filters__label">المستوى</span>');
  monthChips.insertAdjacentHTML("beforebegin", '<span class="filters__label">الشهر</span>');

  function paintChips() {
    tierChips.innerHTML = chipsHtml(tiers, state.tier, false);
    monthChips.innerHTML = chipsHtml(months, state.month, true);
  }

  function bindChips(container, key) {
    container.addEventListener("click", function (e) {
      var btn = e.target.closest(".chip");
      if (!btn) return;
      state[key] = btn.getAttribute("data-value");
      paintChips();
      renderPackages(true);
      syncLinks();
    });
  }
  bindChips(tierChips, "tier");
  bindChips(monthChips, "month");

  /* ---------- WhatsApp messages ---------- */
  function waHref(message) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(message);
  }
  function filterMessage() {
    var t = state.tier === "all" ? "" : " " + tierOf(state.tier).label;
    var m = state.month === "all" ? "" : " في " + monthText(state.month);
    if (!t && !m) return "السلام عليكم، مهتم بباقات العمرة. ممكن أعرف الأسعار والمتاح؟";
    return "السلام عليكم، مهتم بباقات" + t + m + ". ممكن أعرف الأسعار والمتاح؟";
  }
  function packageMessage(p) {
    return "السلام عليكم، مهتم بباقة \"" + p.title + "\"، " + monthText(p.month) + ".\n" +
      "الفندق: " + p.hotel + " (" + num(p.distance) + " م من الحرم).\n" +
      "السعر المعلن: " + num(p.price) + " جنيه للفرد.\n" +
      "ممكن تفاصيل المتاح والتأكيد؟";
  }

  /* في وضع النموذج: اللينك بيفضل محلي (#) والرسالة بتتخزن على العنصر
     عشان المعاينة المحلية تعرضها. مفيش أي wa.me بيتحط في href. */
  function setWaLink(a, message) {
    if (LIVE) {
      a.setAttribute("href", waHref(message));
      a.removeAttribute("data-demo-msg");
    } else {
      a.setAttribute("href", "#");
      a.setAttribute("data-demo-msg", message);
    }
  }

  function syncLinks() {
    $$(".wa-link").forEach(function (a) {
      var pkgId = a.getAttribute("data-pkg");
      var p = pkgId ? packages.filter(function (x) { return x.id === pkgId; })[0] : null;
      setWaLink(a, p ? packageMessage(p) : filterMessage());
    });
    $$("[data-empty-wa]").forEach(function (a) { setWaLink(a, filterMessage()); });
  }

  /* ---------- معاينة محلية (وضع النموذج) ----------
     أي زرار واتساب أو زرار تواصل أو الفورم، في وضع النموذج، بيعرض
     معاينة محلية جوه الصفحة. مفيش window.open، مفيش تحويل لأي
     صفحة، ومفيش fetch لأي endpoint.
  ---------------------------------------------- */
  var previewEl = null;
  var lastFocus = null;

  function buildPreview() {
    var el = document.createElement("div");
    el.className = "preview";
    el.id = "demoPreview";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "demoPreviewTitle");
    el.innerHTML =
      '<div class="preview__panel">' +
        '<p class="preview__kicker">معاينة محلية <span class="preview__chip">' + esc(demo.chip || "نموذج") + "</span></p>" +
        '<h2 class="preview__title" id="demoPreviewTitle"></h2>' +
        '<p class="preview__lead" id="demoPreviewLead"></p>' +
        '<pre class="preview__msg" id="demoPreviewMsg" dir="rtl"></pre>' +
        '<p class="preview__note">مفيش أي رسالة اتبعتت، ولا واتساب اتفتح، ولا أي بيانات اتبعتت لأي مكان. رقم الواتساب اللي على الصفحة بلايسهولدر، فالصفحة دي بتوريك الشكل بس.</p>' +
        '<div class="preview__foot"><button type="button" class="btn btn--brass" id="demoPreviewClose">قفل المعاينة</button></div>' +
      "</div>";
    document.body.appendChild(el);
    el.addEventListener("click", function (e) {
      if (e.target === el || e.target.closest("#demoPreviewClose")) closePreview();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && el.classList.contains("is-open")) closePreview();
    });
    return el;
  }

  function openPreview(title, message, lead) {
    if (!previewEl) previewEl = buildPreview();
    lastFocus = document.activeElement;
    $("#demoPreviewTitle", previewEl).textContent = title;
    $("#demoPreviewLead", previewEl).textContent = lead || "ده نص الرسالة اللي كانت هتتبعت فعليًا في النسخة الحقيقية:";
    $("#demoPreviewMsg", previewEl).textContent = message;
    previewEl.classList.add("is-open");
    document.body.classList.add("preview-open");
    $("#demoPreviewClose", previewEl).focus();
  }

  function closePreview() {
    if (!previewEl) return;
    previewEl.classList.remove("is-open");
    document.body.classList.remove("preview-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (!LIVE) {
    document.addEventListener("click", function (e) {
      var wa = e.target.closest(".wa-link, [data-empty-wa]");
      if (wa) {
        e.preventDefault();
        openPreview("معاينة رسالة واتساب", wa.getAttribute("data-demo-msg") || filterMessage());
        return;
      }
      var link = e.target.closest("[data-demo-contact]");
      if (link) {
        e.preventDefault();
        openPreview("معاينة بيانات التواصل", link.getAttribute("data-demo-contact"),
          "في النسخة الحقيقية الزرار ده بيعمل الآتي:");
      }
    });
  }

  /* ---------- packages ---------- */
  function visible() {
    return packages.filter(function (p) {
      return (state.tier === "all" || p.tier === state.tier) && (state.month === "all" || p.month === state.month);
    });
  }

  function cardHtml(p) {
    var pct = Math.min(100, Math.round((p.distance / 1500) * 100));
    return (
      '<article class="pkg" data-pkg-card="' + esc(p.id) + '">' +
        '<div class="pkg__top">' +
          '<span class="pkg__tier">' + esc(tierOf(p.tier).label) + "</span>" +
          '<span class="pkg__month">' + esc(monthText(p.month)) + "</span>" +
        "</div>" +
        '<h3 class="pkg__title">' + esc(p.title) + "</h3>" +
        '<p class="pkg__hotel">فندق <b>' + esc(p.hotel) + "</b></p>" +
        '<div class="ruler" role="img" aria-label="المسافة من الحرم ' + num(p.distance) + ' متر">' +
          '<div class="ruler__label"><span>المسافة من الحرم</span><b class="num">' + num(p.distance) + " م</b></div>" +
          '<span class="ruler__track">' +
            '<span class="ruler__fill" style="--p:' + pct + '%"></span>' +
            '<span class="ruler__pin" style="--p:' + pct + '%"></span>' +
          "</span>" +
          '<div class="ruler__ends"><span>0</span><span>1.5 كم</span></div>' +
        "</div>" +
        '<div class="pkg__meta"><span>' + esc(p.nights) + " ليال</span><span>" + esc(p.dates) + "</span></div>" +
        '<p class="pkg__price"><b class="num">' + num(p.price) + '</b><span>جنيه / الفرد</span></p>' +
        (p.note ? '<p class="pkg__note">' + esc(p.note) + "</p>" : "") +
        '<a class="btn btn--brass wa-link" data-pkg="' + esc(p.id) + '" href="#" rel="noopener">احجز على واتساب</a>' +
      "</article>"
    );
  }

  function emptyHtml() {
    var t = state.tier === "all" ? "" : " " + tierOf(state.tier).label;
    var m = state.month === "all" ? "" : " في " + monthText(state.month);
    return (
      '<div class="empty">' +
        "<strong>مفيش باقة مطابقة للفلتر ده دلوقتي</strong>" +
        "<p>مفيش باقة" + esc(t) + esc(m) + " معلنة على الصفحة. قول لنا الشهر اللي يناسبك وهنرد عليك بالمتاح.</p>" +
        '<a class="btn btn--brass" data-empty-wa href="#" rel="noopener">اسأل على واتساب</a>' +
      "</div>"
    );
  }

  var grid = $("#packageGrid");
  var count = $("#resultsCount");
  var gsapReady = typeof window.gsap !== "undefined";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function renderPackages(animate) {
    var list = visible();
    grid.innerHTML = list.length ? list.map(cardHtml).join("") : emptyHtml();
    count.textContent = list.length
      ? "المتاح دلوقتي: " + pkgPlural(list.length)
      : "مفيش نتايج للفلتر ده";
    syncLinks();

    if (gsapReady && !reduce) {
      gsap.fromTo(grid.querySelectorAll(".pkg"), { y: 18, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: .6, ease: "power3.out", stagger: animate ? .06 : .08, overwrite: true });
      gsap.fromTo(grid.querySelectorAll(".ruler__fill"),
        { scaleX: 0, transformOrigin: rtlOrigin },
        { scaleX: 1, duration: .85, ease: "power3.out", stagger: .05, delay: .15, overwrite: true });
    }
  }

  /* ---------- trust + faq + footer ---------- */
  var trustItems = [];
  if (trust.years) trustItems.push([trust.years, "سنة خبرة في العمرة"]);
  if (trust.pilgrims) trustItems.push([trust.pilgrims, "معتمر سافروا معانا"]);
  if (trust.rating) trustItems.push([trust.rating, "تقييم جوجل" + (trust.reviews ? " (" + trust.reviews + " مراجعة)" : "")]);
  $("#trustRow").innerHTML = trustItems.map(function (it) {
    return "<div><dt>" + esc(it[1]) + '</dt><dd class="num">' + esc(it[0]) + "</dd></div>";
  }).join("");
  $("#licenceLine").textContent = (C.licence && C.licence.line) || "";

  var trustTitleEl = $("#trustTitle");
  if (trustTitleEl && trust.title) trustTitleEl.textContent = trust.title;
  var trustNoteEl = $("#trustNote");
  if (trustNoteEl) {
    if (trust.note) trustNoteEl.textContent = trust.note;
    else trustNoteEl.parentNode.removeChild(trustNoteEl);
  }

  $("#faqList").innerHTML = faq.map(function (item, i) {
    return '<details class="qa"' + (i === 0 ? " open" : "") + ">" +
      "<summary>" + esc(item.q) + "</summary><p>" + esc(item.a) + "</p></details>";
  }).join("");

  $("#footerBrand").innerHTML = '<a class="brand" href="#top">' + lockup() + "</a>";
  /* في وضع النموذج: التليفون والإيميل كمان معاينة محلية، مفيش dial ولا mail */
  var footPhone = LIVE
    ? '<a href="tel:+' + WA_NUMBER + '"><span dir="ltr" class="num">' + esc(contact.phoneDisplay || "") + "</span></a>"
    : '<a href="#" data-demo-contact="فتح واتساب/تليفون على الرقم ' + esc(contact.phoneDisplay || "") + ' (رقم بلايسهولدر، مش خط شغّال)"><span dir="ltr" class="num">' + esc(contact.phoneDisplay || "") + "</span></a>";
  var footMail = contact.email
    ? (LIVE
      ? '<a href="mailto:' + esc(contact.email) + '">' + esc(contact.email) + "</a>"
      : '<a href="#" data-demo-contact="فتح إيميل جديد على العنوان ' + esc(contact.email) + ' (عنوان نموذج، مش إيميل شغّال)">' + esc(contact.email) + "</a>")
    : "";
  $("#footerMeta").innerHTML =
    footPhone + footMail +
    (C.licence && C.licence.line ? "<span>" + esc(C.licence.line) + "</span>" : "");
  $("#footerNote").textContent = C.demoNote || "";

  /* ---------- form ---------- */
  var fMonth = $("#fMonth");
  var fTier = $("#fTier");
  fMonth.innerHTML = '<option value="all">أي شهر</option>' + months.map(function (m) {
    return '<option value="' + esc(m.id) + '">' + esc(monthText(m.id)) + "</option>";
  }).join("");
  fTier.innerHTML = '<option value="all">أي مستوى</option>' + tiers.map(function (t) {
    return '<option value="' + esc(t.id) + '">' + esc(t.label) + "</option>";
  }).join("");

  function validPhone(v) {
    var digits = String(v).replace(/[\s\-()]/g, "").replace(/^\+?20/, "0");
    return /^01[0125]\d{8}$/.test(digits);
  }

  var form = $("#leadForm");
  var status = $("#formStatus");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#fName").value.trim();
    var phone = $("#fPhone").value.trim();
    var month = fMonth.value;
    var tier = fTier.value;
    var notes = $("#fNotes").value.trim();

    $("#fName").removeAttribute("aria-invalid");
    $("#fPhone").removeAttribute("aria-invalid");
    if (name.length < 2) {
      $("#fName").setAttribute("aria-invalid", "true");
      status.dataset.state = "err";
      status.textContent = "اكتب اسمك الأول.";
      $("#fName").focus();
      return;
    }
    if (!validPhone(phone)) {
      $("#fPhone").setAttribute("aria-invalid", "true");
      status.dataset.state = "err";
      status.textContent = "الرقم مش مظبوط، اكتبه بالشكل 01xxxxxxxxx.";
      $("#fPhone").focus();
      return;
    }

    var payload = {
      name: name,
      phone: phone,
      month: month === "all" ? "أي شهر" : monthText(month),
      tier: tier === "all" ? "أي مستوى" : tierOf(tier).label,
      notes: notes,
      source: "umrah-landing-template",
      page: location.href,
      at: new Date().toISOString()
    };

    var waMsg = "السلام عليكم، أنا " + name + ".\n" +
      "مهتم بعمرة " + (tier === "all" ? "" : tierOf(tier).label + " ") + (month === "all" ? "في أي شهر مناسب" : "في " + monthText(month)) + ".\n" +
      "رقمي: " + phone + (notes ? "\nملاحظة: " + notes : "");

    /* وضع النموذج: معاينة محلية بس، مفيش fetch ومفيش فتح واتساب */
    if (!LIVE) {
      status.dataset.state = "ok";
      status.textContent = "دي معاينة محلية بس: الطلب مبعوتش لأي حد.";
      openPreview("معاينة الطلب", waMsg);
      return;
    }

    if (C.webhookUrl) {
      var btn = $("#formSubmit");
      var done = function (ok) {
        btn.disabled = false;
        if (ok) {
          status.dataset.state = "ok";
          status.textContent = "وصلتنا بياناتك، هنكلّمك على الرقم ده في أقرب وقت.";
          form.reset();
        } else {
          status.dataset.state = "err";
          status.innerHTML = 'مقدرناش نبعت الطلب. <a href="' + waHref(waMsg) + '" target="_blank" rel="noopener" style="text-decoration:underline">ابعته على واتساب بدل كده</a>.';
        }
      };
      btn.disabled = true;
      status.dataset.state = "";
      status.textContent = "بنبعت...";
      fetch(C.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        done(true);
      }).catch(function () {
        /* لو الويب هوك من غير CORS: محاولة تانية من غير قراءة الرد */
        return fetch(C.webhookUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: JSON.stringify(payload)
        }).then(function () { done(true); }, function () { done(false); });
      });
    } else {
      window.open(waHref(waMsg), "_blank", "noopener");
      status.dataset.state = "ok";
      status.textContent = "فتحنا واتساب برسالتك، ابعت الرسالة وهنرد عليك.";
    }
  });

  /* ---------- hero feature link: preselect its package ---------- */
  $("#heroFeature").addEventListener("click", function (e) {
    var link = e.target.closest("[data-feature-pkg]");
    if (!link) return;
    var p = packages.filter(function (x) { return x.id === link.getAttribute("data-feature-pkg"); })[0];
    if (!p) return;
    state.tier = p.tier;
    state.month = p.month;
    paintChips();
    renderPackages(true);
    syncLinks();
  });

  /* ---------- motion ---------- */
  if (gsapReady && !reduce) {
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: "power3.out", duration: .85 });

    var tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.from(".display .ln > span", { yPercent: 112, duration: 1.05, stagger: .1 })
      .from("#heroLede", { y: 16, autoAlpha: 0, duration: .8 }, "-=.6")
      .from(".hero__actions .btn", { y: 14, autoAlpha: 0, duration: .6, stagger: .08 }, "-=.55")
      .from(".stats > div", { y: 12, autoAlpha: 0, duration: .55, stagger: .07 }, "-=.45")
      .from(".feature", { y: 26, autoAlpha: 0, duration: .9 }, "-=1.1");

    $$(".arch-path").forEach(function (path, i) {
      var len = path.getTotalLength ? path.getTotalLength() : 0;
      if (!len) return;
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, { strokeDashoffset: 0, duration: 1.8, delay: .1 + i * .14, ease: "power2.inOut" });
    });

    if (window.ScrollTrigger) {
      $$(".section__head, .ask__intro, .form, .trust__title, .trust__row > div, .trust__licence, .faq__head, .qa").forEach(function (el) {
        gsap.from(el, {
          y: 18, autoAlpha: 0, duration: .6,
          scrollTrigger: { trigger: el, start: "top 94%", once: true }
        });
      });
    }
  }

  /* ---------- go ---------- */
  paintChips();
  renderPackages(false);
  syncLinks();
})();
