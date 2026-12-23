/* Crewline planner: shared renderer (browser + build) and interaction layer. */
(function (g) {
  var DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"], DATES = [7, 8, 9, 10, 11], CAP = 18;
  var OWN = { AK: ["Ana Kerr", "sky"], MR: ["Marcus Reyes", "ink"], SL: ["Sofia Lind", "mint"], DO: ["Dev Okoye", "amber"] };
  var TAG = { Design: "sky", Build: "mint", Ops: "amber", Research: "rose" };
  var TASKS = [
    { id: "t1", t: "Kickoff notes for the Q1 launch", o: "SL", g: "Ops", h: 2, d: 0, doc: "q1-launch-kickoff.md", n: "Capture decisions from the Monday call and send the owner list to everyone on the launch." },
    { id: "t2", t: "Review the onboarding flow", o: "AK", g: "Design", h: 4, d: 0, doc: "onboarding-review.md", n: "Walk through the five screens with fresh eyes and list what a new teammate would not understand." },
    { id: "t3", t: "Pricing page copy", o: "MR", g: "Ops", h: 3, d: 0, doc: "pricing-copy-v3.md", n: "Final wording for the three plan cards. Legal wants the cancellation line kept as is." },
    { id: "t4", t: "Spec: invite flow", o: "DO", g: "Build", h: 5, d: 1, doc: "spec-invite-flow.md", n: "Define roles, expiry and the error states when an invite link is reused." },
    { id: "t5", t: "Interviews with 3 customers", o: "AK", g: "Research", h: 6, d: 1, doc: "interview-guide.md", n: "Three 45-minute calls about how teams plan their week today. Notes go to the shared doc." },
    { id: "t6", t: "Fix the CSV export bug", o: "DO", g: "Build", h: 4, d: 1, doc: "export-bug-212.md", n: "Dates export in the wrong time zone for teams west of UTC. Reproduce, patch, add a test." },
    { id: "t7", t: "Weekly metrics post", o: "SL", g: "Ops", h: 3, d: 1, doc: "metrics-template.md", n: "Pull sign-ups, active teams and churn from the dashboard and write five lines." },
    { id: "t8", t: "Prepare the board deck", o: "MR", g: "Ops", h: 3, d: 1, doc: "board-deck-outline.md", n: "Twelve slides, one chart each. First draft is due to Marcus by Wednesday noon." },
    { id: "t9", t: "Design review: comments v2", o: "AK", g: "Design", h: 3, d: 2, doc: "comments-v2-design.md", n: "Review thread states, empty states and the mobile layout before build starts." },
    { id: "t10", t: "Migrate help articles", o: "SL", g: "Ops", h: 6, d: 2, doc: "help-migration-list.md", n: "Move 38 articles to the new docs space, fix links and mark outdated ones." },
    { id: "t11", t: "Quarter planning", o: "MR", g: "Ops", h: 4, d: 2, doc: "q1-planning.md", n: "Pick three goals for the quarter and agree what the team will not do." },
    { id: "t12", t: "Ship comments v2", o: "DO", g: "Build", h: 8, d: 3, doc: "comments-v2-build.md", n: "Threaded replies, resolve and reopen, mentions. Behind a flag for 10 percent of teams." },
    { id: "t13", t: "QA pass on the invite flow", o: "SL", g: "Build", h: 4, d: 3, doc: "invite-qa-checklist.md", n: "Run the checklist on desktop and phone, including expired and reused links." },
    { id: "t14", t: "Release notes", o: "SL", g: "Ops", h: 2, d: 4, doc: "release-notes-draft.md", n: "Three user-facing changes, plain words, one screenshot each." },
    { id: "t15", t: "Team retro", o: "MR", g: "Ops", h: 2, d: 4, doc: "retro-format.md", n: "What worked, what dragged, one change for next week. Thirty minutes, no slides." },
    { id: "t16", t: "Customer check-in calls", o: "AK", g: "Research", h: 3, d: 4, doc: "checkin-list.md", n: "Call the four teams that started a trial last week and ask what is still unclear." }
  ];
  var I = {
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
    clip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12l-8.5 8.5a5 5 0 01-7-7L14 5a3.5 3.5 0 015 5l-8.5 8.5a2 2 0 01-3-3L15 8"/></svg>'
  };
  function nb(s) { return String(s).replace(/(?<=^|[\s\u00a0])([A-Za-z0-9]{1,3})\s(?=\S)/g, "$1\u00a0"); }
  function clone(a) { return a.map(function (x) { return Object.assign({}, x); }); }
  function load(tasks) { var l = [0, 0, 0, 0, 0]; tasks.forEach(function (t) { l[t.d] += t.h; }); return l; }
  function avatar(o) { return '<span class="av av--' + OWN[o][1] + '" title="' + OWN[o][0] + '">' + o + "</span>"; }
  function renderLoad(st) {
    var l = load(st.tasks);
    return DAYS.map(function (d, i) {
      var over = l[i] > CAP, w = Math.min(100, Math.round(l[i] / CAP * 100));
      return '<div class="' + (over ? "over" : "") + '"><span>' + d + '</span><i><b style="width:' + w + '%"></b></i><span>' + l[i] + "h</span></div>";
    }).join("");
  }
  function row(t, st) {
    return '<li><button type="button" class="tk' + (st.sel === t.id ? " is-sel" : "") + '" draggable="true" data-id="' + t.id + '" aria-pressed="' + (st.sel === t.id) + '">' +
      '<span class="tk__dot c-' + TAG[t.g] + '" aria-hidden="true"></span><span><span class="tk__t">' + nb(t.t) + '</span><span class="tk__m">' + OWN[t.o][0] + " · " + t.g + '</span></span><span class="tk__h">' + t.h + "h</span></button></li>";
  }
  function renderList(st) {
    var l = load(st.tasks);
    return DAYS.map(function (d, i) {
      var items = st.tasks.filter(function (t) { return t.d === i; });
      return '<section class="day" data-day="' + i + '" aria-label="' + d + '"><div class="day__h"><b>' + d + " " + DATES[i] + '</b><span class="hrs' + (l[i] > CAP ? " bad" : "") + '">' + l[i] + "h of " + CAP + "h</span></div><ul>" + items.map(function (t) { return row(t, st); }).join("") + "</ul></section>";
    }).join("");
  }
  function renderBoard(st) {
    var l = load(st.tasks);
    return DAYS.map(function (d, i) {
      var items = st.tasks.filter(function (t) { return t.d === i; });
      return '<section class="col" data-day="' + i + '" aria-label="' + d + '"><div class="col__h"><span>' + d + " " + DATES[i] + '</span><span class="hrs' + (l[i] > CAP ? " bad" : "") + '" style="' + (l[i] > CAP ? "color:var(--rose-d)" : "") + '">' + l[i] + "h</span></div><ul>" +
        items.map(function (t) {
          return '<li><button type="button" class="bk' + (st.sel === t.id ? " is-sel" : "") + '" draggable="true" data-id="' + t.id + '" aria-pressed="' + (st.sel === t.id) + '"><b>' + nb(t.t) + '</b><span class="bk__f"><span class="tag tag--' + TAG[t.g] + '">' + t.g + "</span><span>" + t.h + "h " + avatar(t.o) + "</span></span></button></li>";
        }).join("") + "</ul></section>";
    }).join("");
  }
  function advice(st, t) {
    var l = load(st.tasks), d = t.d;
    if (l[d] > CAP) {
      var best = -1; l.forEach(function (v, i) { if (i !== d && (best < 0 || v < l[best])) best = i; });
      var fits = l[best] + t.h <= CAP && l[d] - t.h <= CAP;
      if (fits) return { ok: false, b: DAYS[d] + " is " + (l[d] - CAP) + "h over capacity", p: "Moving this task to " + DAYS[best] + " puts both days under the " + CAP + "h line." };
      return { ok: false, b: DAYS[d] + " is " + (l[d] - CAP) + "h over capacity", p: "Moving this task to " + DAYS[best] + " helps, but the day will still be tight. Split it or drop something." };
    }
    return { ok: true, b: DAYS[d] + " is at " + l[d] + "h of " + CAP + "h", p: "This task fits. " + (CAP - l[d]) + "h are still free that day." };
  }
  function renderReader(st) {
    var t = st.tasks.filter(function (x) { return x.id === st.sel; })[0] || st.tasks[0], a = advice(st, t);
    var chips = DAYS.map(function (d, i) { return '<button type="button" class="chip" data-move="' + i + '" aria-pressed="' + (t.d === i) + '">' + d + "</button>"; }).join("");
    return '<div class="rd__tool"><span>Task</span><span style="margin-left:auto">' + DAYS[t.d] + " " + DATES[t.d] + '</span></div><div class="rd__body"><h3>' + nb(t.t) + '</h3><div class="rd__meta">' + avatar(t.o) + "<span>" + OWN[t.o][0] + '</span><span class="tag tag--' + TAG[t.g] + '">' + t.g + "</span><span>Estimate " + t.h + 'h</span></div>' +
      '<div class="sum' + (a.ok ? " ok" : "") + '" role="status" aria-live="polite"><b>' + I.spark + "Crewline check · " + a.b + "</b><span>" + a.p + "</span></div>" +
      '<div><p class="vh">Plan for</p><div class="chips" role="group" aria-label="Plan this task for">' + chips + "</div></div>" +
      '<p class="rd__p">' + nb(t.n) + '</p><span class="att">' + I.clip + t.doc + "</span></div>";
  }
  var api = { DAYS: DAYS, CAP: CAP, TASKS: TASKS, clone: clone, load: load, renderLoad: renderLoad, renderList: renderList, renderBoard: renderBoard, renderReader: renderReader };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  g.Crew = api;

  function init(root) {
    var mode = root.getAttribute("data-planner"), st = { tasks: clone(TASKS), sel: "t5" };
    var els = { zone: root.querySelector("[data-zone]"), read: root.querySelector("[data-reader]"), load: root.querySelector("[data-load]"), count: root.querySelector("[data-count]"), reset: root.querySelector("[data-reset]") };
    var drag = null; root.__st = st;
    function paint() {
      els.zone.innerHTML = mode === "board" ? renderBoard(st) : renderList(st);
      if (els.read) els.read.innerHTML = renderReader(st);
      if (els.load) els.load.innerHTML = renderLoad(st);
      if (els.count) els.count.textContent = st.tasks.length;
    }
    function move(id, d, keepFocus) {
      var t = st.tasks.filter(function (x) { return x.id === id; })[0];
      if (!t || t.d === d) return;
      t.d = d; st.sel = id; paint();
      if (keepFocus) { var b = root.querySelector('[data-id="' + id + '"]'); if (b) b.focus({ preventScroll: true }); }
    }
    root.addEventListener("click", function (e) {
      var mv = e.target.closest("[data-move]");
      if (mv && root.contains(mv)) { move(st.sel, +mv.getAttribute("data-move"), false); var c = root.querySelector('[data-move="' + mv.getAttribute("data-move") + '"]'); if (c) c.focus({ preventScroll: true }); return; }
      var b = e.target.closest("[data-id]");
      if (b && root.contains(b)) { st.sel = b.getAttribute("data-id"); paint(); var nb = root.querySelector('[data-id="' + st.sel + '"]'); if (nb) nb.focus({ preventScroll: true }); }
    });
    if (els.reset) els.reset.addEventListener("click", function () { st.tasks = clone(TASKS); st.sel = "t5"; paint(); });
    root.addEventListener("dragstart", function (e) {
      var b = e.target.closest && e.target.closest("[data-id]"); if (!b) return;
      drag = b.getAttribute("data-id"); b.classList.add("is-drag");
      try { e.dataTransfer.setData("text/plain", drag); e.dataTransfer.effectAllowed = "move"; } catch (x) {}
    });
    root.addEventListener("dragend", function () { drag = null; root.querySelectorAll(".is-over,.is-drag").forEach(function (n) { n.classList.remove("is-over", "is-drag"); }); });
    root.addEventListener("dragover", function (e) {
      var z = e.target.closest && e.target.closest("[data-day]"); if (!z || !drag) return;
      e.preventDefault(); root.querySelectorAll(".is-over").forEach(function (n) { if (n !== z) n.classList.remove("is-over"); }); z.classList.add("is-over");
    });
    root.addEventListener("drop", function (e) {
      var z = e.target.closest && e.target.closest("[data-day]"); if (!z || !drag) return;
      e.preventDefault(); var id = drag; drag = null; move(id, +z.getAttribute("data-day"), false);
    });
    paint();
  }
  function ready() { document.querySelectorAll("[data-planner]").forEach(init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})(typeof window !== "undefined" ? window : this);
