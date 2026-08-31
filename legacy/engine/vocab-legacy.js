(function () {
  "use strict";

  var MMA = window.MMA || {};
  MMA.vocab = MMA.vocab || {};

  var SESSION_LIMIT = 10;
  var DAILY_NEW_LIMIT = 5;
  var REVIEW_INTERVALS = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 14 };
  var reminderTimer = null;

  function t(key, vars) {
    return MMA.t ? MMA.t("vocab." + key, vars || {}) : key;
  }

  function ctxText(ctx, key, vars) {
    return ctx && ctx.t ? ctx.t("vocab." + key, vars || {}) : t(key, vars);
  }

  function cards() {
    return MMA.vocab && MMA.vocab.data && Array.isArray(MMA.vocab.data.cards) ? MMA.vocab.data.cards : [];
  }

  function categories() {
    return MMA.vocab && MMA.vocab.data && Array.isArray(MMA.vocab.data.categories) ? MMA.vocab.data.categories : ["all"];
  }

  function pad(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function today() {
    var now = new Date();
    return now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
  }

  function addDays(dateText, days) {
    var parts = String(dateText || today()).split("-");
    var date = new Date(Number(parts[0]) || 1970, (Number(parts[1]) || 1) - 1, Number(parts[2]) || 1);
    date.setDate(date.getDate() + (Number(days) || 0));
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }

  function clampBox(value) {
    var box = Math.round(Number(value) || 1);
    return Math.min(5, Math.max(1, box));
  }

  function defaultVocab() {
    return { cards: {}, dailyLog: {}, settings: { notify: false, notifyHour: 17, lastNotified: "" } };
  }

  function normalizeVocab(raw) {
    var next = defaultVocab();
    var source = raw && typeof raw === "object" ? raw : {};
    var sourceCards = source.cards && typeof source.cards === "object" ? source.cards : {};
    Object.keys(sourceCards).forEach(function (id) {
      var saved = sourceCards[id] || {};
      next.cards[id] = {
        box: clampBox(saved.box),
        due: typeof saved.due === "string" && saved.due ? saved.due : today(),
        streak: Math.max(0, Number(saved.streak) || 0),
        lapses: Math.max(0, Number(saved.lapses) || 0),
        seen: Math.max(0, Number(saved.seen) || 0),
        last: typeof saved.last === "string" ? saved.last : ""
      };
    });
    next.dailyLog = source.dailyLog && typeof source.dailyLog === "object" ? source.dailyLog : {};
    next.settings = source.settings && typeof source.settings === "object" ? source.settings : next.settings;
    next.settings.notify = !!next.settings.notify;
    next.settings.notifyHour = Math.min(23, Math.max(0, Math.round(Number(next.settings.notifyHour) || 17)));
    next.settings.lastNotified = typeof next.settings.lastNotified === "string" ? next.settings.lastNotified : "";
    return next;
  }

  function stateRoot() {
    if (!MMA.state || typeof MMA.state.get !== "function") {
      return null;
    }
    var state = MMA.state.get();
    if (!state || typeof state !== "object") {
      return null;
    }
    state.vocab = normalizeVocab(state.vocab);
    return state;
  }

  function saveState() {
    if (MMA.state && typeof MMA.state.save === "function") {
      MMA.state.save();
    }
  }

  function filteredCards(filter) {
    var cat = filter && filter !== "all" ? filter : "all";
    return cards().filter(function (card) {
      return cat === "all" || card.cat === cat;
    });
  }

  function seenRecord(raw, id) {
    return raw && raw.cards && raw.cards[id] ? raw.cards[id] : null;
  }

  function dueCards(raw, filter) {
    var date = today();
    return filteredCards(filter).filter(function (card) {
      var record = seenRecord(raw, card.id);
      return record && record.due <= date;
    }).sort(function (a, b) {
      var left = seenRecord(raw, a.id) || {};
      var right = seenRecord(raw, b.id) || {};
      return String(left.due || "").localeCompare(String(right.due || "")) || a.id.localeCompare(b.id);
    });
  }

  function newCards(raw, filter) {
    return filteredCards(filter).filter(function (card) {
      var record = seenRecord(raw, card.id);
      return !record || !record.seen;
    });
  }

  function newSeenToday(raw) {
    var date = today();
    return Object.keys(raw.cards || {}).filter(function (id) {
      var record = raw.cards[id];
      return record && record.last === date && record.seen === 1;
    }).length;
  }

  function dueCountFor(raw, filter) {
    var normalized = normalizeVocab(raw);
    var due = dueCards(normalized, filter).length;
    var remainingNew = Math.max(0, DAILY_NEW_LIMIT - newSeenToday(normalized));
    return due + Math.min(remainingNew, newCards(normalized, filter).length);
  }

  function publicDueCount() {
    var state = stateRoot();
    if (!state) {
      return 0;
    }
    return dueCountFor(state.vocab, "all");
  }

  function summarize(vocabRaw) {
    var raw = normalizeVocab(vocabRaw);
    var result = { learned: [], learning: [], difficult: [], counts: { learned: 0, learning: 0, difficult: 0, new: 0 } };
    cards().forEach(function (card) {
      var record = seenRecord(raw, card.id);
      if (!record || !record.seen) {
        result.counts.new += 1;
        return;
      }
      if (record.box >= 4) {
        result.learned.push(card.term);
      }
      if (record.box >= 2 && record.box <= 3) {
        result.learning.push(card.term);
      }
      if (record.lapses >= 2 || (record.box === 1 && record.seen > 1)) {
        result.difficult.push(card.term);
      }
    });
    result.counts.learned = result.learned.length;
    result.counts.learning = result.learning.length;
    result.counts.difficult = result.difficult.length;
    return result;
  }

  function buildQueue(raw, filter, freePractice) {
    if (freePractice) {
      return filteredCards(filter).slice(0, SESSION_LIMIT);
    }
    var due = dueCards(raw, filter).slice(0, SESSION_LIMIT);
    var remaining = Math.max(0, SESSION_LIMIT - due.length);
    var remainingNew = Math.max(0, DAILY_NEW_LIMIT - newSeenToday(raw));
    return due.concat(newCards(raw, filter).slice(0, Math.min(remaining, remainingNew)));
  }

  function ensureCard(raw, id) {
    if (!raw.cards[id]) {
      raw.cards[id] = { box: 1, due: today(), streak: 0, lapses: 0, seen: 0, last: "" };
    }
    raw.cards[id].box = clampBox(raw.cards[id].box);
    return raw.cards[id];
  }

  function updateDailyLog(raw, correct) {
    var date = today();
    if (!raw.dailyLog[date]) {
      raw.dailyLog[date] = { reviewed: 0, correct: 0 };
    }
    raw.dailyLog[date].reviewed = Math.max(0, Number(raw.dailyLog[date].reviewed) || 0) + 1;
    raw.dailyLog[date].correct = Math.max(0, Number(raw.dailyLog[date].correct) || 0) + (correct ? 1 : 0);
  }

  function reviewCard(id, outcome) {
    var state = stateRoot();
    if (!state) {
      return null;
    }
    var raw = state.vocab;
    var record = ensureCard(raw, id);
    var before = clampBox(record.box);
    var date = today();
    record.seen += 1;
    record.last = date;
    if (outcome === "know") {
      record.box = Math.min(5, before + 1);
      record.streak += 1;
      record.due = addDays(date, REVIEW_INTERVALS[record.box]);
      updateDailyLog(raw, true);
    } else if (outcome === "tricky") {
      record.box = 1;
      record.streak = 0;
      record.lapses += 1;
      record.due = addDays(date, 1);
      updateDailyLog(raw, false);
    } else {
      record.box = Math.max(1, before - 1);
      record.streak = 0;
      if (before > record.box) {
        record.lapses += 1;
      }
      record.due = addDays(date, 1);
      updateDailyLog(raw, false);
    }
    saveState();
    return record;
  }

  function dailyCheck(opened) {
    var state = stateRoot();
    if (!state) {
      return false;
    }
    var settings = state.vocab.settings;
    var date = today();
    if (!settings.notify || settings.lastNotified === date) {
      return false;
    }
    if (!opened && new Date().getHours() < settings.notifyHour) {
      return false;
    }
    try {
      if (!window.Notification || window.Notification.permission !== "granted") {
        return false;
      }
    } catch (error) {
      return false;
    }
    var count = publicDueCount();
    if (count <= 0) {
      return false;
    }
    try {
      new window.Notification(t("notifyTitle"), { body: t("notifyBody", { count: count }) });
      settings.lastNotified = date;
      saveState();
      return true;
    } catch (error) {
      return false;
    }
  }

  function button(className, text, attrs) {
    return MMA.el("button", { className: className, text: text, attrs: attrs || { type: "button" } });
  }

  function clear(node) {
    if (MMA.clear) {
      MMA.clear(node);
      return;
    }
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function renderGoal(ctx, count) {
    if (MMA.ui && typeof MMA.ui.goalBanner === "function") {
      return MMA.ui.goalBanner(count > 0 ? "vocab.goalDue" : "vocab.goalDone", { count: count });
    }
    return MMA.el("div", { className: "goal-banner", children: [
      MMA.el("p", { className: "kicker", text: ctxText(ctx, "filterLabel") }),
      MMA.el("p", { className: "goal-text", text: ctxText(ctx, count > 0 ? "goalDue" : "goalDone", { count: count }) })
    ] });
  }

  function renderProgress(ctx, raw) {
    var date = today();
    var log = raw.dailyLog[date] || { reviewed: 0, correct: 0 };
    var boxes = [1, 2, 3, 4, 5].map(function (box) {
      return Object.keys(raw.cards || {}).filter(function (id) {
        return raw.cards[id] && raw.cards[id].box === box;
      }).length;
    });
    return MMA.el("div", { className: "vocab-progress progress-hud", children: [
      MMA.el("div", { className: "hud-stat", children: [MMA.el("span", { className: "hud-label", text: ctxText(ctx, "dueToday") }), MMA.el("strong", { className: "hud-value", text: String(dueCountFor(raw, "all")) })] }),
      MMA.el("div", { className: "hud-stat", children: [MMA.el("span", { className: "hud-label", text: ctxText(ctx, "doneToday") }), MMA.el("strong", { className: "hud-value", text: String(log.reviewed || 0) + "/" + String(log.correct || 0) })] }),
      MMA.el("div", { className: "hud-stat vocab-box-stat", children: [
        MMA.el("span", { className: "hud-label", text: ctxText(ctx, "boxMeter") }),
        MMA.el("div", { className: "vocab-boxes", children: boxes.map(function (count, index) {
          return MMA.el("span", { className: "vocab-box", attrs: { title: ctxText(ctx, "boxLabel", { box: index + 1 }) }, children: [MMA.el("strong", { text: String(index + 1) }), MMA.el("span", { text: String(count) })] });
        }) })
      ] })
    ] });
  }

  function renderFilters(ctx, activeFilter, onPick) {
    return MMA.el("div", { className: "vocab-filter-wrap", children: [
      MMA.el("p", { className: "kicker", text: ctxText(ctx, "filterLabel") }),
      MMA.el("div", { className: "vocab-filters", children: categories().map(function (cat) {
        var key = "category" + cat.charAt(0).toUpperCase() + cat.slice(1);
        var chip = button("vocab-filter-chip" + (activeFilter === cat ? " is-active" : ""), ctxText(ctx, key), { type: "button", "aria-pressed": activeFilter === cat ? "true" : "false" });
        chip.addEventListener("click", function () { onPick(cat); });
        return chip;
      }) })
    ] });
  }

  function renderFlashcard(ctx, card, options) {
    var showingExplanation = !!options.showingExplanation;
    var showingTermEnglish = !!options.showingTermEnglish;
    var showingDefEnglish = !!options.showingDefEnglish;
    var termChip = button("vocab-en-chip", ctxText(ctx, "enChip"), { type: "button", "aria-pressed": showingTermEnglish ? "true" : "false" });
    var explainChip = button("vocab-en-chip", ctxText(ctx, "enChip"), { type: "button", "aria-pressed": showingDefEnglish ? "true" : "false" });
    var reveal = button("secondary-button vocab-reveal", ctxText(ctx, showingExplanation ? "hideExplanation" : "showExplanation"));
    termChip.addEventListener("click", options.toggleTermEnglish);
    explainChip.addEventListener("click", options.toggleDefEnglish);
    reveal.addEventListener("click", options.toggleExplanation);
    return MMA.el("div", { className: "workspace", children: [
      MMA.el("article", { className: "vocab-card", attrs: { "aria-label": ctxText(ctx, "cardLabel") }, children: [
        MMA.el("div", { className: "vocab-term-row", children: [MMA.el("strong", { className: "vocab-term", text: card.term }), termChip] }),
        showingTermEnglish ? MMA.el("p", { className: "vocab-english", text: card.en }) : null,
        reveal,
        showingExplanation ? MMA.el("div", { className: "vocab-explanation", children: [
          MMA.el("div", { className: "vocab-term-row", children: [MMA.el("p", { text: card.def }), explainChip] }),
          showingDefEnglish ? MMA.el("p", { className: "vocab-english", text: card.enDef }) : null
        ] }) : null
      ] })
    ] });
  }

  function renderSelfAssessment(ctx, onAnswer, feedback) {
    var taskChildren = [
      MMA.ui && MMA.ui.taskQuestion ? MMA.ui.taskQuestion("vocab.yourTask") : MMA.el("p", { className: "task-question", text: ctxText(ctx, "yourTask") }),
      MMA.el("div", { className: "vocab-answer-row", children: [
        button("magic-button", ctxText(ctx, "know"), { type: "button", "data-vocab-answer": "know" }),
        button("secondary-button", ctxText(ctx, "practice"), { type: "button", "data-vocab-answer": "practice" }),
        button("secondary-button vocab-tricky", ctxText(ctx, "tricky"), { type: "button", "data-vocab-answer": "tricky" })
      ] }),
      feedback
    ];
    var node = MMA.ui && typeof MMA.ui.taskCard === "function" ? MMA.ui.taskCard(taskChildren) : MMA.el("div", { className: "task-card exercise-card", children: taskChildren });
    node.addEventListener("click", function (event) {
      var target = event.target.closest("[data-vocab-answer]");
      if (target) {
        onAnswer(target.getAttribute("data-vocab-answer"));
      }
    });
    return node;
  }

  function notificationStatus(raw) {
    try {
      if (!window.Notification) {
        return "remindersUnsupported";
      }
      if (window.Notification.permission === "denied") {
        return "remindersBlocked";
      }
      return raw.settings.notify && window.Notification.permission === "granted" ? "remindersOn" : "remindersOff";
    } catch (error) {
      return "remindersUnsupported";
    }
  }

  function renderNotifications(ctx, raw) {
    var status = MMA.el("p", { className: "muted", attrs: { role: "status" }, text: ctxText(ctx, notificationStatus(raw)) });
    var enable = button("magic-button", ctxText(ctx, "enableReminders"));
    var select = MMA.el("select", { attrs: { "aria-label": ctxText(ctx, "reminderHour") }, children: [16, 17, 18, 19].map(function (hour) {
      return MMA.el("option", { text: String(hour) + ":00", attrs: { value: String(hour), selected: raw.settings.notifyHour === hour ? "selected" : false } });
    }) });
    select.addEventListener("change", function () {
      var state = stateRoot();
      if (!state) {
        return;
      }
      state.vocab.settings.notifyHour = Math.min(23, Math.max(0, Math.round(Number(select.value) || 17)));
      saveState();
    });
    enable.addEventListener("click", function () {
      var state = stateRoot();
      if (!state) {
        return;
      }
      if (!window.Notification || typeof window.Notification.requestPermission !== "function") {
        state.vocab.settings.notify = false;
        saveState();
        status.textContent = ctxText(ctx, "remindersUnsupported");
        return;
      }
      try {
        var request = window.Notification.requestPermission();
        if (request && typeof request.then === "function") {
          request.then(function (permission) {
            state.vocab.settings.notify = permission === "granted";
            saveState();
            status.textContent = ctxText(ctx, notificationStatus(state.vocab));
          });
        }
      } catch (error) {
        state.vocab.settings.notify = false;
        saveState();
        status.textContent = ctxText(ctx, "remindersUnsupported");
      }
    });
    return MMA.el("div", { className: "task-card exercise-card vocab-notifications", children: [
      MMA.el("p", { className: "kicker", text: ctxText(ctx, "notificationsTitle") }),
      MMA.el("p", { className: "task-question", text: ctxText(ctx, "notificationsBody") }),
      MMA.el("label", { className: "field-stack", children: [MMA.el("span", { className: "muted", text: ctxText(ctx, "reminderHour") }), select] }),
      MMA.el("div", { className: "screen-actions", children: [enable, status] })
    ] });
  }

  function renderTip(ctx) {
    if (MMA.ui && typeof MMA.ui.tipStrip === "function") {
      return MMA.ui.tipStrip("vocab.tipLabel", "vocab.boxesTip");
    }
    return MMA.el("div", { className: "tip-strip", children: [MMA.el("span", { className: "tip-label", text: ctxText(ctx, "tipLabel") }), MMA.el("p", { text: ctxText(ctx, "boxesTip") })] });
  }

  function renderRoute(ctx) {
    var state = stateRoot();
    var cleanup = [];
    var timers = [];
    if (!state) {
      ctx.root.appendChild(MMA.el("section", { className: "screen", children: [MMA.el("div", { className: "card", children: [MMA.el("p", { className: "subtitle", text: ctxText(ctx, "noState") })] })] }));
      return { cleanup: function () {} };
    }
    var activeFilter = "all";
    var freePractice = false;
    var sessionIds = null;
    var showingExplanation = false;
    var showingTermEnglish = false;
    var showingDefEnglish = false;
    var root = MMA.el("section", { className: "screen vocab-screen" });
    var content = MMA.el("div", { className: "card vocab-shell" });
    ctx.root.appendChild(root);
    root.appendChild(MMA.el("div", { className: "screen-header", children: [
      button("secondary-button", ctxText(ctx, "back"), { type: "button", "data-route": "map" }),
      MMA.languageToggle ? MMA.languageToggle() : null
    ] }));
    root.appendChild(content);

    function stopTimers() {
      timers.forEach(function (id) { window.clearTimeout(id); });
      timers = [];
    }

    function resetCardToggles() {
      showingExplanation = false;
      showingTermEnglish = false;
      showingDefEnglish = false;
    }

    function render() {
      stopTimers();
      state = stateRoot();
      var raw = state.vocab;
      if (!sessionIds) {
        sessionIds = buildQueue(raw, activeFilter, freePractice).map(function (c) { return c.id; });
      }
      var queue = sessionIds.map(function (id) {
        return cards().filter(function (c) { return c.id === id; })[0];
      }).filter(Boolean);
      var card = queue[0];
      var feedback = MMA.el("div", { className: "feedback hidden", attrs: { role: "status" } });
      clear(content);
      content.appendChild(MMA.el("p", { className: "kicker", text: ctxText(ctx, freePractice ? "freePractice" : "kicker") }));
      content.appendChild(MMA.el("h2", { text: ctxText(ctx, "title") }));
      content.appendChild(MMA.el("p", { className: "subtitle", text: ctxText(ctx, "intro") }));
      content.appendChild(renderGoal(ctx, dueCountFor(raw, "all")));
      content.appendChild(renderProgress(ctx, raw));
      content.appendChild(renderFilters(ctx, activeFilter, function (cat) {
        activeFilter = cat;
        freePractice = false;
        sessionIds = null;
        resetCardToggles();
        render();
      }));
      if (!card) {
        content.appendChild(MMA.el("div", { className: "workspace", children: [
          MMA.el("article", { className: "vocab-card", children: [
            MMA.el("h3", { text: activeFilter === "all" ? ctxText(ctx, "allDoneTitle") : ctxText(ctx, "emptyFilter") }),
            MMA.el("p", { className: "subtitle", text: ctxText(ctx, "allDoneBody") }),
            button("magic-button", ctxText(ctx, "practiceMore"), { type: "button", "data-vocab-practice-more": "true" })
          ] })
        ] }));
          content.querySelector("[data-vocab-practice-more]").addEventListener("click", function () {
          freePractice = true;
          sessionIds = null;
          resetCardToggles();
          render();
        });
      } else {
        content.appendChild(renderFlashcard(ctx, card, {
          showingExplanation: showingExplanation,
          showingTermEnglish: showingTermEnglish,
          showingDefEnglish: showingDefEnglish,
          toggleExplanation: function () { showingExplanation = !showingExplanation; render(); },
          toggleTermEnglish: function () { showingTermEnglish = !showingTermEnglish; render(); },
          toggleDefEnglish: function () { showingDefEnglish = !showingDefEnglish; render(); }
        }));
        content.appendChild(renderSelfAssessment(ctx, function (outcome) {
          reviewCard(card.id, outcome);
          sessionIds = sessionIds.filter(function (id) { return id !== card.id; });
          feedback.classList.remove("hidden", "is-correct", "is-try-again");
          feedback.classList.add(outcome === "know" ? "is-correct" : "is-try-again");
          feedback.textContent = ctxText(ctx, outcome === "know" ? "feedbackKnow" : outcome === "tricky" ? "feedbackTricky" : "feedbackPractice");
          if (ctx.play) {
            ctx.play(outcome === "know" ? "correct" : "wrong");
          }
          if (ctx.animate) {
            ctx.animate(feedback, outcome === "know" ? "correct-spark" : "gentle-shake");
          }
          timers.push(window.setTimeout(function () {
            resetCardToggles();
            render();
          }, 300));
        }, feedback));
      }
      content.appendChild(renderNotifications(ctx, raw));
      content.appendChild(renderTip(ctx));
      if (ctx.animate) {
        ctx.animate(content, "card-enter");
      }
    }

    render();
    return { cleanup: function () {
      stopTimers();
      sessionIds = null;
      cleanup.forEach(function (off) { off(); });
    } };
  }

  MMA.vocab.dueCount = publicDueCount;
  MMA.vocab.summarize = summarize;
  MMA.vocab.dailyCheck = dailyCheck;
  MMA.vocab.review = reviewCard;
  MMA.vocab.queueFor = buildQueue;
  MMA.vocab.allCards = cards;
  MMA.vocab.filteredCards = filteredCards;
  MMA.vocab.ensure = ensureCard;
  MMA.vocab.today = today;
  MMA.vocab.newSeenToday = newSeenToday;

  if (typeof MMA.registerRoute === "function") {
    MMA.registerRoute("vocab", renderRoute);
  }

  if (window.setTimeout) {
    window.setTimeout(function () { dailyCheck(true); }, 0);
  }
  if (window.setInterval) {
    reminderTimer = window.setInterval(function () { dailyCheck(false); }, 30 * 60 * 1000);
  }
  window.MMA = MMA;
}());
