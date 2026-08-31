(function () {
  "use strict";

  var MMA = window.MMA || {};
  MMA.games = MMA.games || {};

  function t(ctx, key, vars) {
    return ctx.t(key, vars || {});
  }

  function button(className, text, attrs) {
    return MMA.el("button", { className: className, text: text, attrs: attrs || { type: "button" } });
  }

  function normalizeNumber(value) {
    return Number(String(value || "").replace(/\s/g, "").replace(/,/g, ""));
  }

  function normalizeText(value) {
    return String(value || "").toLowerCase().replace(/\s+/g, "").replace(/[.,!?]/g, "");
  }

  function makeFeedback() {
    return MMA.el("div", { className: "feedback", attrs: { role: "status" } });
  }

  function setFeedback(ctx, node, key, correct, vars) {
    node.className = "feedback " + (correct ? "is-correct" : "is-try-again");
    node.textContent = t(ctx, key, vars || {});
    ctx.animate(node, correct ? "correct-spark" : "gentle-shake");
    ctx.play(correct ? "correct" : "wrong");
  }

  function problems() {
    return [
      { id: "b1", fields: [
        { key: "boss.b1.field1", answer: 1325 },
        { key: "boss.b1.field2", answer: 325 },
        { key: "boss.b1.field3", answer: 263 },
        { key: "boss.b1.field4", answer: 412 }
      ] },
      { id: "b2", fields: [
        { key: "boss.b2.field1", answer: 54 },
        { key: "boss.b2.field2", answer: 694 }
      ] },
      { id: "b3", fields: [
        { key: "boss.b3.field1", answer: 116 }
      ] },
      { id: "b4", fields: [
        { key: "boss.b4.field1", answer: 6 },
        { key: "boss.b4.field2", answer: 126 },
        { key: "boss.b4.field3", answer: 252 },
        { key: "boss.b4.field4", answer: 378 }
      ] },
      { id: "b5", fields: [
        { key: "boss.b5.field1", aliases: ["cat", "cats", "котарак", "котараци", "🐈", "🐈‍⬛"] },
        { key: "boss.b5.field2", aliases: ["cat", "cats", "котарак", "котараци", "🐈", "🐈‍⬛"] },
        { key: "boss.b5.field3", aliases: ["cat", "cats", "котарак", "котараци", "🐈", "🐈‍⬛"] }
      ] },
      { id: "b6", fields: [
        { key: "boss.b6.field1", answer: 50 },
        { key: "boss.b6.field2", answer: 145 }
      ] },
      { id: "b7", fields: [
        { key: "boss.b7.field1", answer: 180 },
        { key: "boss.b7.field2", answer: 240 }
      ] },
      { id: "b8", fields: [
        { key: "boss.b8.field1", answer: 48 },
        { key: "boss.b8.field2", answer: 6 }
      ] },
      { id: "b9", fields: [
        { key: "boss.b9.field1", answer: 12 },
        { key: "boss.b9.field2", answer: 12 },
        { key: "boss.b9.field3", answer: 24 },
        { key: "boss.b9.field4", answer: 36 }
      ] },
      { id: "b10", fields: [
        { key: "boss.b10.field1", answer: 185 },
        { key: "boss.b10.field2", answer: 370 },
        { key: "boss.b10.field3", answer: 630 }
      ] }
    ];
  }

  function answerMatches(field, value) {
    if (field.aliases) {
      var normalized = normalizeText(value);
      return field.aliases.some(function (alias) { return normalizeText(alias) === normalized; });
    }
    return normalizeNumber(value) === field.answer;
  }

  function renderProgress(ctx, list, currentIndex) {
    var badges = MMA.state.get().boss.badges || {};
    return MMA.el("div", { className: "progress-hud", children: list.map(function (problem, index) {
      var earned = !!badges[problem.id];
      return button(earned ? "magic-button" : "secondary-button", earned ? "★" : String(index + 1), {
        type: "button",
        "aria-label": t(ctx, "boss.problem", { number: String(index + 1) }),
        "aria-current": index === currentIndex ? "step" : false
      });
    }) });
  }

  function renderModel(ctx, problem, root) {
    MMA.clear(root);
    if (MMA.models && problem.id === "b3" && typeof MMA.models.renderChain === "function") {
      try {
        MMA.models.renderChain(root, {
          startLabelKey: "games.potion.mysteryStart",
          steps: [
            { opKey: "games.potion.chip.minus20", forwardKey: "games.potion.chip.minus20", inverseKey: "games.potion.chip.plus20" },
            { opKey: "games.potion.chip.divide2", forwardKey: "games.potion.chip.divide2", inverseKey: "games.potion.chip.times2" },
            { opKey: "games.potion.chip.plus3", forwardKey: "games.potion.chip.plus3", inverseKey: "games.potion.chip.minus3" }
          ],
          endLabelKey: "games.potion.knownEnd",
          mode: "backward"
        });
        return;
      } catch (error) {
        MMA.clear(root);
      }
    }
    if (MMA.models && (problem.id === "b4" || problem.id === "b9") && typeof MMA.models.renderBarModel === "function") {
      try {
        MMA.models.renderBarModel(root, {
          titleKey: "boss." + problem.id + ".model",
          bars: [{ labelKey: "boss." + problem.id + ".title", segments: problem.fields.map(function (field) { return { labelKey: field.key, value: field.answer || 1 }; }) }]
        });
        return;
      } catch (error) {
        MMA.clear(root);
      }
    }
    root.appendChild(MMA.el("p", { className: "subtitle", text: t(ctx, "boss." + problem.id + ".model") }));
  }

  function startBoss(ctx) {
    var cleanup = [];
    var list = problems();
    var currentIndex = 0;
    var hintCount = 0;
    var attempts = 0;
    var inputs = [];
    var feedback = makeFeedback();

    function earnedCount() {
      var badges = MMA.state.get().boss.badges || {};
      return list.filter(function (problem) { return !!badges[problem.id]; }).length;
    }

    function renderCelebration() {
      var screen = MMA.el("section", { className: "screen", children: [
        MMA.el("div", { className: "card intro-card", children: [
          MMA.el("p", { className: "kicker", text: t(ctx, "boss.progressTitle") }),
          MMA.el("h2", { text: t(ctx, "boss.openTitle") }),
          MMA.el("p", { className: "subtitle", text: t(ctx, "boss.allDone") }),
          button("magic-button", t(ctx, "games.shared.back"), { type: "button", "data-route": "map" })
        ] })
      ] });
      MMA.clear(ctx.root);
      ctx.root.appendChild(screen);
      ctx.animate(screen.querySelector(".card"), "float-star");
      MMA.state.completeGame("boss", { stars: 3, completed: true });
    }

    function renderRoom(index) {
      cleanup.forEach(function (off) { off(); });
      cleanup = [];
      currentIndex = Math.max(0, Math.min(list.length - 1, index));
      hintCount = 0;
      attempts = 0;
      inputs = [];
      feedback = makeFeedback();
      var problem = list[currentIndex];
      var model = MMA.el("div", { className: "bar-model" });
      var hintBox = MMA.el("div", { className: "task-steps hint-box" });
      var form = MMA.ui.taskCard([MMA.ui.taskQuestion("boss.roomTask")]);
      renderModel(ctx, problem, model);

      function renderHints() {
        MMA.clear(hintBox);
        var count = Math.max(0, Math.min(3, hintCount));
        if (!count) {
          hintBox.appendChild(MMA.ui.tipStrip("games.shared.tip", "boss.inputHint"));
          return;
        }
        for (var i = 1; i <= count; i += 1) {
          hintBox.appendChild(MMA.el("div", { className: "tip-strip", children: [
            MMA.el("span", { className: "tip-label", text: t(ctx, "boss.hintLabel", { number: String(i) }) }),
            MMA.el("p", { text: t(ctx, "boss." + problem.id + ".hint" + i) })
          ] }));
        }
      }

      function makeFields() {
        problem.fields.forEach(function (field) {
          var input = MMA.el("input", { attrs: { type: "text", inputmode: field.aliases ? "text" : "decimal", "aria-label": t(ctx, field.key) } });
          inputs.push({ input: input, field: field });
          form.appendChild(MMA.el("label", { className: "field-stack", children: [
            MMA.el("span", { className: "muted", text: t(ctx, field.key) }),
            input
          ] }));
        });
      }

      function checkAnswers() {
        attempts += 1;
        var filled = inputs.every(function (entry) { return String(entry.input.value || "").trim().length > 0; });
        if (!filled) {
          setFeedback(ctx, feedback, "boss.needAll", false);
          return;
        }
        var correct = inputs.every(function (entry) { return answerMatches(entry.field, entry.input.value); });
        if (!correct) {
          hintCount = Math.min(3, hintCount + 1);
          renderHints();
          setFeedback(ctx, feedback, "boss.tryAgain", false);
          return;
        }
        var alreadyEarned = !!(MMA.state.get().boss.badges || {})[problem.id];
        MMA.state.completeBossProblem(problem.id, { correctFirstTry: attempts === 1 && hintCount === 0, hintsUsed: hintCount, attempts: attempts });
        setFeedback(ctx, feedback, alreadyEarned ? "boss.alreadyEarned" : "boss.correct", true);
        ctx.play("unlock");
        ctx.animate(feedback, "badge-pop");
        if (earnedCount() >= list.length) {
          var final = button("magic-button", t(ctx, "boss.finalButton"));
          cleanup.push(MMA.on(final, "click", renderCelebration));
          form.appendChild(final);
        }
      }

      function nextRoom() {
        if (currentIndex + 1 >= list.length) {
          if (earnedCount() >= list.length) {
            renderCelebration();
          }
          return;
        }
        renderRoom(currentIndex + 1);
      }

      function renderMapButtons() {
        var map = renderProgress(ctx, list, currentIndex);
        MMA.qa("button", map).forEach(function (mapButton, mapIndex) {
          cleanup.push(MMA.on(mapButton, "click", function () { renderRoom(mapIndex); }));
        });
        return map;
      }

      makeFields();
      renderHints();
      var hintButton = button("secondary-button", t(ctx, "games.shared.hint"));
      var check = button("magic-button", t(ctx, "boss.check"));
      var next = button("secondary-button", t(ctx, "boss.nextRoom"));
      cleanup.push(MMA.on(hintButton, "click", function () {
        hintCount = Math.min(3, hintCount + 1);
        renderHints();
        ctx.play("click");
      }));
      cleanup.push(MMA.on(check, "click", checkAnswers));
      cleanup.push(MMA.on(next, "click", nextRoom));
      form.appendChild(MMA.el("div", { className: "screen-actions", children: [hintButton, check, next] }));
      feedback.textContent = t(ctx, "boss.inputHint");
      form.appendChild(feedback);
      var modelWorkspace = MMA.el("div", { className: "workspace", children: [
        model,
        MMA.ui.workspaceCaption("boss.modelCaption")
      ] });

      var screen = MMA.el("section", { className: "screen", children: [
        MMA.el("div", { className: "screen-header", children: [button("secondary-button", t(ctx, "games.shared.back"), { type: "button", "data-route": "map" }), MMA.languageToggle()] }),
        MMA.el("div", { className: "card", children: [
          MMA.el("p", { className: "kicker", text: t(ctx, "boss.problem", { number: String(currentIndex + 1) }) }),
          MMA.el("h2", { text: t(ctx, "boss." + problem.id + ".title") }),
          renderMapButtons(),
          MMA.ui.goalBanner("boss." + problem.id + ".story"),
          modelWorkspace,
          form,
          hintBox
        ] })
      ] });
      MMA.clear(ctx.root);
      ctx.root.appendChild(screen);
      ctx.animate(screen.querySelector(".card"), "card-enter");
    }

    function renderOpen() {
      var start = button("magic-button", t(ctx, "boss.start"));
      cleanup.push(MMA.on(start, "click", function () { renderRoom(0); }));
      var badges = MMA.state.get().boss.badges || {};
      var badgeNodes = list.map(function (problem, index) {
        return MMA.el("div", { className: "hint-box", children: [
          MMA.el("strong", { text: String(index + 1) }),
          MMA.el("p", { text: t(ctx, "boss." + problem.id + ".title") }),
          MMA.el("p", { className: "muted", text: badges[problem.id] ? t(ctx, "boss.badgeEarned", { badge: t(ctx, "boss." + problem.id + ".badge") }) : t(ctx, "core.unlocked") })
        ] });
      });
      var towerWorkspace = MMA.el("div", { className: "workspace", children: [
        MMA.el("div", { className: "level-map", children: badgeNodes }),
        MMA.ui.workspaceCaption("boss.towerCaption")
      ] });
      var screen = MMA.el("section", { className: "screen", children: [
        MMA.el("div", { className: "screen-header", children: [button("secondary-button", t(ctx, "games.shared.back"), { type: "button", "data-route": "map" }), MMA.languageToggle()] }),
        MMA.el("div", { className: "card boss-tower", children: [
          MMA.el("p", { className: "kicker", text: t(ctx, "boss.openKicker") }),
          MMA.el("h2", { text: t(ctx, "boss.openTitle") }),
          MMA.el("p", { className: "subtitle", text: t(ctx, "boss.openIntro") }),
          MMA.ui.goalBanner("boss.openGoal"),
          MMA.el("div", { className: "progress-hud", children: [
            MMA.el("strong", { text: t(ctx, "boss.progressTitle") }),
            MMA.el("span", { text: MMA.formatNumber(earnedCount()) + "/10" })
          ] }),
          towerWorkspace,
          MMA.ui.taskCard([
            MMA.ui.taskQuestion("boss.openTask"),
            start
          ])
        ] })
      ] });
      MMA.clear(ctx.root);
      ctx.root.appendChild(screen);
      ctx.animate(screen.querySelector(".card"), "card-enter");
    }

    renderOpen();
    return { cleanup: function () { cleanup.forEach(function (off) { off(); }); } };
  }

  MMA.games.startBoss = startBoss;
  if (typeof MMA.registerGame === "function") {
    MMA.registerGame({ id: "boss", type: "boss", titleKey: "boss.openTitle", levelIds: ["L7"], route: "game/boss", render: function (ctx) { return MMA.games.startBoss(ctx); } });
  }
  window.MMA = MMA;
}());
