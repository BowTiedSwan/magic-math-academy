(function () {
  "use strict";

  var MMA = window.MMA;

  function levelFallbacks() {
    return [
      { id: "L0", order: 0, titleKey: "core.levelL0Title", subtitleKey: "core.levelL0Subtitle", conceptKey: "core.levelL0Concept", icon: "I" },
      { id: "L1", order: 1, titleKey: "core.levelL1Title", subtitleKey: "core.levelL1Subtitle", conceptKey: "core.levelL1Concept", icon: "+" },
      { id: "L2", order: 2, titleKey: "core.levelL2Title", subtitleKey: "core.levelL2Subtitle", conceptKey: "core.levelL2Concept", icon: "-" },
      { id: "L3", order: 3, titleKey: "core.levelL3Title", subtitleKey: "core.levelL3Subtitle", conceptKey: "core.levelL3Concept", icon: "=" },
      { id: "L4", order: 4, titleKey: "core.levelL4Title", subtitleKey: "core.levelL4Subtitle", conceptKey: "core.levelL4Concept", icon: "x" },
      { id: "L5", order: 5, titleKey: "core.levelL5Title", subtitleKey: "core.levelL5Subtitle", conceptKey: "core.levelL5Concept", icon: "/" },
      { id: "L6", order: 6, titleKey: "core.levelL6Title", subtitleKey: "core.levelL6Subtitle", conceptKey: "core.levelL6Concept", icon: "1/2" },
      { id: "L7", order: 7, titleKey: "core.levelL7Title", subtitleKey: "core.levelL7Subtitle", conceptKey: "core.levelL7Concept", icon: "?" }
    ];
  }

  function languageButton() {
    return MMA.el("button", {
      className: "lang-toggle",
      text: MMA.t("core.toggleLanguage"),
      attrs: { type: "button", "aria-label": MMA.t("core.toggleLanguage") }
    });
  }

  function wireLanguage(button, cleanup) {
    cleanup.push(MMA.on(button, "click", function () {
      MMA.toggleLanguage();
    }));
  }

  function uiText(key, vars) {
    return MMA.t ? MMA.t(key, vars || {}) : key;
  }

  MMA.ui = {
    goalBanner: function (textKey, vars) {
      return MMA.el("div", { className: "goal-banner", children: [
        MMA.el("p", { className: "kicker", text: uiText("games.shared.mission") }),
        MMA.el("p", { className: "goal-text", text: uiText(textKey, vars) })
      ] });
    },
    taskCard: function (children) {
      return MMA.el("div", { className: "task-card exercise-card", children: [
        MMA.el("p", { className: "kicker", text: uiText("games.shared.task") }),
        children || []
      ] });
    },
    tipStrip: function (labelKey, textKey, vars) {
      return MMA.el("div", { className: "tip-strip", children: [
        MMA.el("span", { className: "tip-label", text: uiText(labelKey) }),
        MMA.el("p", { text: uiText(textKey, vars) })
      ] });
    },
    workspaceCaption: function (textKey, vars) {
      return MMA.el("p", { className: "workspace-caption", text: uiText(textKey, vars) });
    },
    sceneImage: function (src) {
      return MMA.el("img", { className: "scene-image", attrs: { src: src, alt: "", "aria-hidden": "true" } });
    },
    taskQuestion: function (textKey, vars) {
      return MMA.el("p", { className: "task-question", text: uiText(textKey, vars) });
    }
  };

  function stars(count) {
    var safeCount = MMA.clamp(count, 0, 3);
    var nodes = [];
    for (var i = 1; i <= 3; i += 1) {
      nodes.push(MMA.el("span", { className: i <= safeCount ? "" : "star-empty", text: "★" }));
    }
    return MMA.el("div", { className: "star-row", attrs: { "aria-label": MMA.t("core.starsLabel") + " " + safeCount }, children: nodes });
  }

  function activeUser() {
    var id = MMA.users && MMA.users.activeId ? MMA.users.activeId() : null;
    var users = MMA.users && MMA.users.list ? MMA.users.list() : [];
    return users.filter(function (user) { return user.id === id; })[0] || null;
  }

  function avatarImg(avatar, name, className) {
    return MMA.el("img", {
      className: className,
      attrs: { src: "assets/avatars/a" + avatar + ".jpg", alt: name || "", width: "36", height: "36" }
    });
  }

  function userChip() {
    var user = activeUser();
    if (!user) {
      return null;
    }
    return MMA.el("button", { className: "user-chip", attrs: { type: "button", "data-route": "accounts", "aria-label": MMA.t("core.switchStudent") }, children: [
      avatarImg(user.avatar, user.name, "user-chip-avatar"),
      MMA.el("span", { text: user.name })
    ] });
  }

  function formatMinutes(seconds) {
    return MMA.formatNumber(Math.round((Number(seconds) || 0) / 60)) + " " + MMA.t("core.minutesShort");
  }

  function sumTime(timeByDay) {
    var days = timeByDay && typeof timeByDay === "object" ? timeByDay : {};
    return Object.keys(days).reduce(function (sum, day) {
      return sum + (Number(days[day]) || 0);
    }, 0);
  }

  function completedFromMastery(mastery) {
    return (mastery || []).filter(function (item) {
      return item && item.completed;
    }).length;
  }

  function vocabSummary(vocabRaw) {
    if (MMA.vocab && typeof MMA.vocab.summarize === "function") {
      return MMA.vocab.summarize(vocabRaw);
    }
    return { learned: 0, learning: 0, difficult: 0 };
  }

  function renderVocabNode() {
    return MMA.el("button", {
      className: "level-node game-node vocab-node",
      attrs: { type: "button", "data-route": "vocab" },
      children: [
        MMA.el("span", { className: "node-icon", text: "AZ" }),
        MMA.el("span", { className: "node-title", text: MMA.t("core.vocabButtonTitle") }),
        MMA.el("span", { className: "node-subtitle", text: MMA.t("core.practiceGames") })
      ]
    });
  }

  function renderStudentSummary(ctx, user) {
    var snapshot = MMA.state.snapshotFor(user.id);
    var summary = vocabSummary(snapshot.vocabRaw);
    return MMA.el("article", { className: "student-summary-card", children: [
      MMA.el("div", { className: "student-summary-head", children: [
        avatarImg(user.avatar, user.name, "student-summary-avatar"),
        MMA.el("div", { children: [
          MMA.el("strong", { text: user.name }),
          MMA.el("span", { className: "muted", text: ctx.t("core.totalStars", { stars: MMA.formatNumber(snapshot.totalStars || 0) }) })
        ] })
      ] }),
      MMA.el("div", { className: "student-metrics", children: [
        MMA.el("span", { text: ctx.t("core.complete") + ": " + completedFromMastery(snapshot.mastery) }),
        MMA.el("span", { text: ctx.t("core.sessionTime") + ": " + formatMinutes(sumTime(snapshot.timeByDay)) })
      ] }),
      MMA.el("div", { className: "word-metrics", children: [
        MMA.el("span", { text: ctx.t("core.wordsLearned") + ": " + MMA.formatNumber(summary.counts ? summary.counts.learned : 0) }),
        MMA.el("span", { text: ctx.t("core.wordsLearning") + ": " + MMA.formatNumber(summary.counts ? summary.counts.learning : 0) }),
        MMA.el("span", { text: ctx.t("core.wordsDifficult") + ": " + MMA.formatNumber(summary.counts ? summary.counts.difficult : 0) })
      ] })
    ] });
  }

  function recentDays() {
    var days = [];
    var now = new Date();
    for (var i = 6; i >= 0; i -= 1) {
      var day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      days.push(day.toISOString().slice(0, 10));
    }
    return days;
  }

  function renderTimeBars(timeByDay) {
    var days = recentDays();
    var maxSeconds = days.reduce(function (max, day) {
      return Math.max(max, Number(timeByDay && timeByDay[day]) || 0);
    }, 60);
    return MMA.el("div", { className: "time-bars", children: days.map(function (day) {
      var seconds = Number(timeByDay && timeByDay[day]) || 0;
      return MMA.el("div", { className: "time-bar-row", children: [
        MMA.el("span", { className: "time-day", text: day.slice(5) }),
        MMA.el("span", { className: "time-bar-track", children: [MMA.el("span", { className: "time-bar-fill", attrs: { style: "width: " + Math.max(4, Math.round((seconds / maxSeconds) * 100)) + "%" } })] }),
        MMA.el("span", { className: "time-minutes", text: formatMinutes(seconds) })
      ] });
    }) });
  }

  function mergedLevels() {
    var registered = MMA.getLevels();
    var byId = {};
    levelFallbacks().forEach(function (level) {
      byId[level.id] = level;
    });
    registered.forEach(function (level) {
      byId[level.id] = level;
    });
    return Object.keys(byId).map(function (id) {
      return byId[id];
    }).sort(function (a, b) {
      return (a.order || 0) - (b.order || 0);
    });
  }

  function renderIntro(ctx) {
    var cleanup = [];
    var lang = languageButton();
    wireLanguage(lang, cleanup);
    var start = MMA.el("button", { className: "magic-button", text: ctx.t("core.introStart"), attrs: { type: "button", "data-route": "map" } });
    var screen = MMA.el("section", {
      className: "screen intro-screen",
      children: [
        MMA.el("div", { className: "screen-actions", children: [MMA.el("span"), lang] }),
        MMA.el("div", {
          className: "card intro-card",
          children: [
            MMA.el("img", { className: "intro-mascot", attrs: { src: "assets/witch-mascot.jpg", alt: "", "aria-hidden": "true" } }),
            MMA.el("div", { className: "intro-art", attrs: { "aria-hidden": "true" }, children: [MMA.el("div", { className: "witch-hat" }), MMA.el("div", { className: "broom-art" })] }),
            MMA.el("p", { className: "kicker", text: ctx.t("core.introKicker") }),
            MMA.el("h1", { className: "magic-title", text: ctx.t("core.appTitle") }),
            MMA.el("p", { className: "subtitle", text: ctx.t("core.appSubtitle") }),
            start
          ]
        })
      ]
    });
    ctx.root.appendChild(screen);
    ctx.animate(screen.querySelector(".intro-card"), "card-enter");
    return { cleanup: function () { cleanup.forEach(function (off) { off(); }); } };
  }

  function renderHud(levels) {
    var totalStars = levels.reduce(function (sum, level) {
      return sum + (MMA.state.getLevel(level.id).stars || 0);
    }, 0);
    var completed = levels.filter(function (level) {
      return MMA.state.getLevel(level.id).completed;
    }).length;
    var percent = Math.round((completed / 8) * 100);
    return MMA.el("div", {
      className: "progress-hud",
      children: [
        MMA.el("div", { className: "hud-stat", children: [MMA.el("span", { className: "hud-label", text: MMA.t("core.starsLabel") }), MMA.el("strong", { className: "hud-value", text: MMA.t("core.totalStars", { stars: MMA.formatNumber(totalStars) }) })] }),
        MMA.el("div", { className: "hud-stat", children: [MMA.el("span", { className: "hud-label", text: MMA.t("core.completionLabel") }), MMA.el("strong", { className: "hud-value", text: MMA.t("core.percentDone", { percent: percent }) })] })
      ]
    });
  }

  function nodeStatus(progress, unlocked) {
    if (!unlocked) {
      return MMA.t("core.locked");
    }
    return progress.completed ? MMA.t("core.complete") : MMA.t("core.unlocked");
  }

  function renderLevelNode(level) {
    var progress = MMA.state.getLevel(level.id);
    var unlocked = MMA.state.isUnlocked(level.id);
    var className = "level-node" + (unlocked ? "" : " is-locked") + (progress.completed ? " is-complete" : "");
    return MMA.el("button", {
      className: className,
      attrs: {
        type: "button",
        "data-route": unlocked ? "level/" + level.id : false,
        "aria-disabled": unlocked ? "false" : "true"
      },
      children: [
        MMA.el("span", { className: "node-icon", text: level.icon || "*" }),
        MMA.el("span", { className: "node-title", text: MMA.t(level.titleKey || "core.levelTitleFallback", { number: String((level.order || 0) + 1) }) }),
        MMA.el("span", { className: "node-subtitle", text: MMA.t(level.subtitleKey || "core.levelSubtitleFallback") }),
        stars(progress.stars || 0),
        MMA.el("span", { className: "node-subtitle", text: nodeStatus(progress, unlocked) })
      ]
    });
  }

  function renderBossNode() {
    var unlocked = MMA.state.isUnlocked("boss");
    var state = MMA.state.get().boss;
    return MMA.el("button", {
      className: "boss-tower" + (unlocked ? "" : " is-locked") + (state.completed ? " is-complete" : ""),
      attrs: { type: "button", "data-route": unlocked ? "game/boss" : false, "aria-disabled": unlocked ? "false" : "true" },
      children: [
        MMA.el("span", { className: "node-icon", text: "▲" }),
        MMA.el("span", { className: "node-title", text: MMA.t("core.bossTower") }),
        MMA.el("span", { className: "node-subtitle", text: MMA.t("core.bossSubtitle") }),
        stars(state.bestStars || 0)
      ]
    });
  }

  var GAME_ICONS = { potion: "🧪", flight: "🧹", cave: "🏛️" };

  function renderGameNode(game) {
    var saved = MMA.state.get().games && MMA.state.get().games[game.id];
    var progress = saved || { bestStars: 0, completed: false };
    return MMA.el("button", {
      className: "level-node game-node" + (progress.completed ? " is-complete" : ""),
      attrs: { type: "button", "data-route": game.route },
      children: [
        MMA.el("span", { className: "node-icon", text: GAME_ICONS[game.id] || "✨" }),
        MMA.el("span", { className: "node-title", text: MMA.t(game.titleKey) }),
        stars(progress.bestStars || 0)
      ]
    });
  }

  function renderMap(ctx) {
    var cleanup = [];
    var levels = mergedLevels();
    var lang = languageButton();
    wireLanguage(lang, cleanup);
    var nodes = levels.map(renderLevelNode);
    var practiceGames = MMA.getGames().filter(function (game) {
      return game.type === "microgame";
    });
    if (practiceGames.length) {
      nodes.push(MMA.el("div", { className: "map-section-label", text: MMA.t("core.practiceGames") }));
      nodes.push(renderVocabNode());
      practiceGames.forEach(function (game) {
        nodes.push(renderGameNode(game));
      });
    } else {
      nodes.push(MMA.el("div", { className: "map-section-label", text: MMA.t("core.practiceGames") }));
      nodes.push(renderVocabNode());
    }
    nodes.push(renderBossNode());
    var chip = userChip();
    var actions = [chip, lang, MMA.el("button", { className: "secondary-button", text: ctx.t("core.parentPanel"), attrs: { type: "button", "data-route": "parent" } })].filter(Boolean);
    var screen = MMA.el("section", {
      className: "screen map-screen",
      children: [
        MMA.el("div", { className: "screen-header", children: [MMA.el("div", { children: [MMA.el("p", { className: "kicker", text: ctx.t("core.appTitle") }), MMA.el("h2", { text: ctx.t("core.mapTitle") }), MMA.el("p", { className: "subtitle", text: ctx.t("core.mapSubtitle") })] }), MMA.el("div", { className: "screen-actions", children: actions })] }),
        renderHud(levels),
        MMA.el("div", { className: "level-map", children: nodes })
      ]
    });
    ctx.root.appendChild(screen);
    return { cleanup: function () { cleanup.forEach(function (off) { off(); }); } };
  }

  function renderParent(ctx) {
    var cleanup = [];
    var confirmReset = false;
    var lang = languageButton();
    wireLanguage(lang, cleanup);
    var resetHint = MMA.el("span", { className: "muted", text: "" });
    var resetButton = MMA.el("button", { className: "secondary-button", text: ctx.t("core.reset"), attrs: { type: "button" } });
    var cancelButton = MMA.el("button", { className: "secondary-button hidden", text: ctx.t("core.cancel"), attrs: { type: "button" } });

    cleanup.push(MMA.on(resetButton, "click", function () {
      if (!confirmReset) {
        confirmReset = true;
        resetHint.textContent = ctx.t("core.resetConfirm");
        cancelButton.classList.remove("hidden");
        ctx.animate(resetButton, "gentle-shake");
        return;
      }
      MMA.state.reset();
      ctx.play("unlock");
      ctx.rerender();
    }));
    cleanup.push(MMA.on(cancelButton, "click", function () {
      confirmReset = false;
      resetHint.textContent = "";
      cancelButton.classList.add("hidden");
    }));

    var masteryRows = MMA.state.getMastery().map(function (item) {
      return MMA.el("tr", { children: [
        MMA.el("td", { text: item.title }),
        MMA.el("td", { children: [stars(item.stars)] }),
        MMA.el("td", { text: item.needsPractice ? ctx.t("core.needsPractice") : item.completed ? ctx.t("core.ready") : ctx.t("core.unlocked") })
      ] });
    });
    var sessions = MMA.state.get().parent.sessions.slice().reverse();
    var sessionNodes = sessions.length ? sessions.map(function (session) {
      var date = new Date(session.date);
      var label = isNaN(date.getTime()) ? session.date : date.toLocaleString(ctx.lang === "bg" ? "bg-BG" : "en-US");
      return MMA.el("li", { text: label + " · " + ctx.t("core.routeLabel") + ": " + session.route + " · " + ctx.t("core.resultLabel") + ": " + session.result });
    }) : [MMA.el("li", { text: ctx.t("core.noSessions") })];

    var warning = MMA.state.hasStorageWarning() ? MMA.el("div", { className: "storage-warning", text: ctx.t("core.storageWarning") }) : null;
    var users = MMA.users && MMA.users.list ? MMA.users.list() : [];
    var active = MMA.users && MMA.users.activeId ? MMA.users.activeId() : null;
    var activeSnapshot = active ? MMA.state.snapshotFor(active) : { timeByDay: {} };
    var studentCards = users.length ? users.map(function (user) {
      return renderStudentSummary(ctx, user);
    }) : [MMA.el("div", { className: "tip-strip", children: [MMA.el("span", { className: "tip-label", text: ctx.t("core.newStudent") }), MMA.el("p", { text: ctx.t("core.noStudents") })] })];
    var screen = MMA.el("section", {
      className: "screen parent-screen",
      children: [
        MMA.el("div", { className: "screen-header", children: [MMA.el("button", { className: "secondary-button", text: ctx.t("core.backToMap"), attrs: { type: "button", "data-route": "map" } }), lang] }),
        MMA.el("div", { className: "parent-panel", children: [
          MMA.el("p", { className: "kicker", text: ctx.t("core.parentPanel") }),
          MMA.el("h2", { text: ctx.t("core.parentPanelTitle") }),
          warning,
          MMA.el("div", { className: "parent-grid", children: [
            MMA.el("section", { children: [
              MMA.el("h3", { text: ctx.t("core.mastery") }),
              MMA.el("table", { className: "mastery-table", children: [
                MMA.el("thead", { children: [MMA.el("tr", { children: [MMA.el("th", { text: ctx.t("core.mastery") }), MMA.el("th", { text: ctx.t("core.starsLabel") }), MMA.el("th", { text: ctx.t("core.needsPractice") })] })] }),
                MMA.el("tbody", { children: masteryRows })
              ] })
            ] }),
            MMA.el("section", { children: [MMA.el("h3", { text: ctx.t("core.perStudent") }), MMA.el("div", { className: "student-summary-grid", children: studentCards })] }),
            MMA.el("section", { children: [MMA.el("h3", { text: ctx.t("core.sessionTime") }), renderTimeBars(activeSnapshot.timeByDay || {})] }),
            MMA.el("section", { children: [MMA.el("h3", { text: ctx.t("core.sessionHistory") }), MMA.el("ul", { className: "session-list", children: sessionNodes })] }),
            MMA.el("div", { className: "danger-zone", children: [resetButton, cancelButton, resetHint] })
          ] })
        ] })
      ]
    });
    ctx.root.appendChild(screen);
    return { cleanup: function () { cleanup.forEach(function (off) { off(); }); } };
  }

  MMA.languageToggle = function () {
    var btn = MMA.el("button", {
      className: "lang-toggle",
      text: MMA.t("core.toggleLanguage"),
      attrs: { type: "button", "aria-label": MMA.t("core.toggleLanguage") }
    });
    MMA.on(btn, "click", function () {
      MMA.toggleLanguage();
    });
    return btn;
  };

  MMA.registerRoute("intro", renderIntro);
  MMA.registerRoute("map", renderMap);
  MMA.registerRoute("parent", renderParent);
  MMA.registerRoute("vocab", function (ctx) {
    ctx.root.appendChild(MMA.el("section", { className: "screen", children: [
      MMA.el("div", { className: "card coming-alive", children: [
        MMA.el("p", { className: "kicker", text: ctx.t("core.practiceGames") }),
        MMA.el("h1", { text: ctx.t("core.vocabButtonTitle") }),
        MMA.el("p", { className: "subtitle", text: ctx.t("core.comingAliveText", { route: "vocab" }) }),
        MMA.el("button", { className: "magic-button", text: ctx.t("core.backToMap"), attrs: { type: "button", "data-route": "map" } })
      ] })
    ] }));
  });

  document.addEventListener("DOMContentLoaded", function () {
    function needsAccountGuard() {
      var route = (window.location.hash || "").replace(/^#/, "") || "intro";
      if (MMA.users && !MMA.users.activeId() && route !== "accounts") {
        window.location.hash = "accounts";
        return true;
      }
      return false;
    }
    var originalRenderRoute = MMA.renderRoute;
    MMA.renderRoute = function () {
      if (!needsAccountGuard()) {
        originalRenderRoute();
      }
    };
    window.addEventListener("hashchange", needsAccountGuard);
    if (MMA.users && MMA.users.onUsersChange) {
      MMA.users.onUsersChange(function () {
        MMA.renderRoute();
      });
    }
    if (MMA.state && MMA.state.trackSession) {
      MMA.state.trackSession();
    }
    needsAccountGuard();
    MMA.boot();
  });
}());
