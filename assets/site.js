(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (/[?&]static/.test(location.search)) document.documentElement.classList.add("is-static");
  var tt; function toast(m) { var t = $(".toast"); if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); } t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("on"); }, 2600); }
  var $h = $(".hdr"); function stuck() { if ($h) $h.classList.toggle("is-stuck", window.scrollY > 8); } stuck(); window.addEventListener("scroll", stuck, { passive: true });
  /* dropdowns */
  $$(".dd__b").forEach(function (b) {
    b.addEventListener("click", function (e) { e.stopPropagation(); var o = b.getAttribute("aria-expanded") === "true"; $$(".dd__b").forEach(function (x) { x.setAttribute("aria-expanded", "false"); }); b.setAttribute("aria-expanded", String(!o)); });
  });
  document.addEventListener("click", function () { $$(".dd__b").forEach(function (x) { x.setAttribute("aria-expanded", "false"); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { $$(".dd__b").forEach(function (x) { x.setAttribute("aria-expanded", "false"); }); closeSheet(); } });
  window.addEventListener("resize", function () { if (window.innerWidth >= 900) closeSheet(); });
  /* mobile sheet */
  var sheet = $(".sheet"), burger = $(".hdr .burger"), lastFocus;
  function openSheet() { if (!sheet) return; lastFocus = document.activeElement; sheet.hidden = false; document.documentElement.style.overflow = document.body.style.overflow = "hidden"; requestAnimationFrame(function () { sheet.classList.add("is-open"); }); burger.setAttribute("aria-expanded", "true"); var f = $("[data-close]", sheet); if (f) f.focus(); }
  function closeSheet() { if (!sheet || sheet.hidden) return; sheet.classList.remove("is-open"); document.documentElement.style.overflow = document.body.style.overflow = ""; burger.setAttribute("aria-expanded", "false"); setTimeout(function () { sheet.hidden = true; }, reduce ? 0 : 420); if (lastFocus) lastFocus.focus(); }
  if (burger) burger.addEventListener("click", openSheet);
  if (sheet) { sheet.addEventListener("click", function (e) { if (e.target === sheet || e.target.closest("[data-close]") || e.target.closest("a")) closeSheet(); }); }
  /* reveal */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach(function (n) { io.observe(n); });
  } else $$(".reveal").forEach(function (n) { n.classList.add("is-in"); });
  /* logo to top */
  $$("[data-top]").forEach(function (a) { a.addEventListener("click", function (e) { if (location.pathname.replace(/\/$/, "").split("/").pop() === "index.html" || location.pathname.endsWith("/")) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); } }); });

  /* pricing toggle (home) */
  var PLAN = { team: { m: 9, y: 7 }, business: { m: 15, y: 12 } };
  var sw = $("[data-bill]");
  if (sw) sw.addEventListener("click", function () {
    var y = sw.getAttribute("aria-checked") !== "true"; sw.setAttribute("aria-checked", String(y));
    $$("[data-price]").forEach(function (n) { var p = PLAN[n.getAttribute("data-price")]; n.textContent = "$" + (y ? p.y : p.m); });
    $$("[data-sub]").forEach(function (n) { var p = PLAN[n.getAttribute("data-sub")]; n.textContent = y ? "Billed yearly: $" + p.y * 12 + " per seat" : "Billed monthly, cancel any time"; });
    $("[data-ylab]").classList.toggle("is-on", y);
  });

  /* calculator */
  var calc = $("[data-calc]");
  if (calc) {
    var S = { seats: 12, plan: "team", bill: "y" }, range = $("[data-seats]", calc), num = $("[data-seatsnum]", calc);
    function money(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
    function draw() {
      var out = $("[data-out]", calc), free = S.plan === "free";
      var p = free ? { m: 0, y: 0 } : PLAN[S.plan], per = S.bill === "y" ? p.y : p.m;
      var disc = free ? 0 : S.seats >= 100 ? 0.15 : S.seats >= 50 ? 0.10 : 0;
      var eff = per * (1 - disc), month = free ? 0 : eff * S.seats, year = month * 12, full = free ? 0 : p.m * (1 - disc) * S.seats;
      $("[data-big]", out).innerHTML = money(Math.round(month * 100) / 100) + " <small>per month</small>";
      $("[data-d-seats]", out).textContent = S.seats + (S.seats === 1 ? " seat" : " seats");
      $("[data-d-per]", out).textContent = free ? "$0" : money(Math.round(eff * 100) / 100) + " per seat";
      $("[data-d-disc]", out).textContent = disc ? disc * 100 + "% off" : "None under 50 seats";
      $("[data-d-bill]", out).textContent = free ? "Free forever" : S.bill === "y" ? money(Math.round(year)) + " billed yearly" : "Billed monthly";
      $("[data-d-save]", out).textContent = free ? "-" : S.bill === "y" ? money(Math.round((full - month) * 12)) + " a year vs monthly" : "Switch to yearly to save " + money(Math.round((p.m - p.y) * (1 - disc) * S.seats * 12)) + " a year";
      var warn = $("[data-warn]", calc); warn.textContent = free && S.seats > 5 ? "The Free plan covers up to 5 people. Pick Team or Business for " + S.seats + " seats." : "";
      $("[data-plan-note]", calc).textContent = S.plan === "business" ? "Business adds roles and approvals, audit log and a named contact." : S.plan === "team" ? "Team includes unlimited plans, docs, time tracking and all integrations." : "Free keeps one shared plan and 10 docs for tiny teams.";
    }
    function setSeats(v) { v = Math.max(1, Math.min(200, Math.round(+v) || 1)); S.seats = v; range.value = v; num.value = v; num.removeAttribute("aria-invalid"); $("[data-seaterr]", calc).textContent = ""; draw(); }
    range.addEventListener("input", function () { setSeats(range.value); });
    num.addEventListener("input", function () { var v = +num.value; if (!v || v < 1 || v > 200) { num.setAttribute("aria-invalid", "true"); $("[data-seaterr]", calc).textContent = "Enter a number from 1 to 200."; return; } setSeats(v); });
    num.addEventListener("blur", function () { setSeats(num.value); });
    $$("[data-plan] button", calc).forEach(function (b) { b.addEventListener("click", function () { S.plan = b.getAttribute("data-v"); $$("[data-plan] button", calc).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); draw(); }); });
    $$("[data-billing] button", calc).forEach(function (b) { b.addEventListener("click", function () { S.bill = b.getAttribute("data-v"); $$("[data-billing] button", calc).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); draw(); }); });
    setSeats(S.seats);
  }

  /* compare: mobile plan switcher */
  var cm = $("[data-cmpm]");
  if (cm) $$(".seg button", cm).forEach(function (b) { b.addEventListener("click", function () { var k = b.getAttribute("data-k"); $$(".seg button", cm).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); $$("[data-pl]", cm).forEach(function (d) { d.hidden = d.getAttribute("data-pl") !== k; }); }); });

  /* integrations filter */
  var ig = $("[data-ig]");
  if (ig) {
    var cat = "All", q = "", cards = $$(".card", ig), empty = $("[data-empty]"), cnt = $("[data-igcount]");
    function f() { var n = 0; cards.forEach(function (c) { var ok = (cat === "All" || c.getAttribute("data-c") === cat) && (!q || c.textContent.toLowerCase().indexOf(q) > -1); c.hidden = !ok; if (ok) n++; }); empty.hidden = n > 0; cnt.textContent = n + (n === 1 ? " integration" : " integrations"); }
    $$("[data-cat] .chip").forEach(function (b) { b.addEventListener("click", function () { cat = b.getAttribute("data-v"); $$("[data-cat] .chip").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); f(); }); });
    $("[data-q]").addEventListener("input", function (e) { q = e.target.value.trim().toLowerCase(); f(); });
    f();
  }

  /* time tracker */
  var tm = $("[data-timer]");
  if (tm) {
    var sec = 2 * 3600 + 14 * 60, run = false, iv, out = $("output", tm), btn = $("button", tm);
    function fmt(s) { var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h + ":" + (m < 10 ? "0" : "") + m + ":" + (x < 10 ? "0" : "") + x; }
    out.textContent = fmt(sec);
    btn.addEventListener("click", function () { run = !run; btn.textContent = run ? "Pause" : "Resume"; btn.setAttribute("aria-pressed", String(run)); clearInterval(iv); if (run) iv = setInterval(function () { sec++; out.textContent = fmt(sec); }, 1000); });
    var add = $("[data-addhour]"); if (add) add.addEventListener("click", function () { var c = $("[data-cell]"); c.textContent = (parseFloat(c.textContent) + 1).toFixed(1); var t = $("[data-total]"); t.textContent = (parseFloat(t.textContent) + 1).toFixed(1); toast("1h added to Thursday"); });
  }

  /* insights tabs */
  var ins = $("[data-ins]");
  if (ins) {
    var D = { All: [58, 66, 72, 85, 96, 88, 79, 71], Design: [52, 55, 61, 70, 74, 69, 64, 60], Build: [64, 78, 88, 99, 112, 104, 91, 80], Ops: [55, 60, 63, 68, 72, 70, 68, 64] };
    var bars = $$(".bars b", ins), note = $("[data-insnote]", ins);
    function draw2(k) { var d = D[k], max = 120; bars.forEach(function (b, i) { b.style.height = d[i] / max * 100 + "%"; b.className = d[i] > 96 ? "o" : ""; b.title = "Week " + (i + 45) + ": " + d[i] + "% of capacity"; }); var over = d.filter(function (v) { return v > 96; }).length; note.classList.toggle("ok", !over); note.textContent = over ? k + " ran above 96% in " + over + (over > 1 ? " weeks" : " week") + ". That is where work slipped." : k + " stayed under 96% of capacity for all eight weeks."; }
    $$("[data-tab]", ins).forEach(function (b) { b.addEventListener("click", function () { $$("[data-tab]", ins).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); draw2(b.getAttribute("data-tab")); }); });
    draw2("All");
  }

  /* docs: resolve comments */
  $$("[data-resolve]").forEach(function (b) { b.addEventListener("click", function () { var c = b.closest(".cm"), done = b.getAttribute("data-done") !== "1"; c.style.opacity = done ? ".55" : ""; b.textContent = done ? "Reopen" : "Resolve"; b.setAttribute("data-done", done ? "1" : "0"); toast(done ? "Comment resolved" : "Comment reopened"); }); });

  /* wizard */
  var wz = $("[data-wiz]");
  if (wz) {
    var step = 0, steps = $$(".step", wz), bar = $$(".steps li", wz), data = {};
    function show(n, quiet) { step = n; steps.forEach(function (s, i) { s.classList.toggle("on", i === n); }); bar.forEach(function (b, i) { b.className = i < n ? "done" : i === n ? "on" : ""; }); $(".done-box", wz).classList.remove("on"); $(".steps", wz).hidden = false; var h = $("h2", steps[n]); if (h && !quiet) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } $("[data-stepno]", wz).textContent = "Step " + (n + 1) + " of 3"; }
    function err(id, msg) { var e = $("#" + id + "-err"), i = $("#" + id); if (e) e.textContent = msg || ""; if (i) { if (msg) { i.setAttribute("aria-invalid", "true"); i.setAttribute("aria-describedby", id + "-err"); } else i.removeAttribute("aria-invalid"); } return !msg; }
    function v0() { var a = err("size", $("#size").value ? "" : "Choose your team size."), b = err("role", $("#role").value ? "" : "Choose the role closest to yours."); return a && b; }
    function v1() { var n = $$('input[name=need]:checked', wz).length; var ok = n > 0; $("#need-err").textContent = ok ? "" : "Pick at least one thing you want to see."; var s = data.slot; $("#slot-err").textContent = s ? "" : "Pick a time for the call."; return ok && !!s; }
    function v2() {
      var name = $("#name").value.trim(), em = $("#email").value.trim(), co = $("#company").value.trim(), ok = true;
      ok = err("name", name.length < 2 ? "Enter your name." : "") && ok;
      ok = err("email", !em ? "Enter your work email." : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) ? "This does not look like an email address. Example: ana@company.com" : "") && ok;
      ok = err("company", co.length < 2 ? "Enter your company name." : "") && ok;
      var c = $("#consent").checked; $("#consent-err").textContent = c ? "" : "Please agree so we can contact you about this demo."; return ok && c;
    }
    $$("[data-slot]", wz).forEach(function (b) { b.addEventListener("click", function () { data.slot = b.getAttribute("data-slot"); $$("[data-slot]", wz).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); $("#slot-err").textContent = ""; }); });
    $$("[data-next]", wz).forEach(function (b) { b.addEventListener("click", function () { if (step === 0 && v0()) show(1); else if (step === 1 && v1()) show(2); }); });
    $$("[data-back]", wz).forEach(function (b) { b.addEventListener("click", function () { show(Math.max(0, step - 1)); }); });
    $$("select,input", wz).forEach(function (i) { i.addEventListener("input", function () { if (i.getAttribute("aria-invalid")) { if (step === 0) v0(); if (step === 2) v2(); } }); });
    wz.addEventListener("submit", function (e) {
      e.preventDefault(); if (step !== 2 || !v2()) return;
      var needs = $$('input[name=need]:checked', wz).map(function (x) { return x.value; }).join(", ");
      var rows = [["Name", $("#name").value.trim()], ["Work email", $("#email").value.trim()], ["Company", $("#company").value.trim()], ["Team", $("#size").selectedOptions[0].text + ", " + $("#role").selectedOptions[0].text], ["Focus", needs], ["Call", data.slot]];
      $("[data-recap]", wz).innerHTML = rows.map(function (r) { var d = document.createElement("div"), t = document.createElement("dt"), v = document.createElement("dd"); t.textContent = r[0]; v.textContent = r[1]; d.appendChild(t); d.appendChild(v); return d.outerHTML; }).join("");
      steps.forEach(function (s) { s.classList.remove("on"); }); $(".steps", wz).hidden = true; var db = $(".done-box", wz); db.classList.add("on"); var h = $("h2", db); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); $("[data-stepno]", wz).textContent = "Request sent";
    });
    var ch = $("[data-change]", wz); if (ch) ch.addEventListener("click", function () { show(0); });
    show(0, true);
  }
})();
