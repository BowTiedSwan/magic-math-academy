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

  function makeFeedback() {
    return MMA.el("div", { className: "feedback", attrs: { role: "status" } });
  }

  function setFeedback(ctx, node, key, correct) {
    node.className = "feedback " + (correct ? "is-correct" : "is-try-again");
    node.textContent = t(ctx, key);
    ctx.animate(node, correct ? "correct-spark" : "gentle-shake");
    ctx.play(correct ? "correct" : "wrong");
  }

  function renderGroupModel(ctx, root) {
    MMA.clear(root);
    if (MMA.models && typeof MMA.models.renderBarModel === "function") {
      try {
        MMA.models.renderBarModel(root, {
          titleKey: "games.cave.groupUnit",
          bars: [
            { labelKey: "games.cave.heads", segments: [
              { labelKey: "games.cave.ravens", value: 2 },
              { labelKey: "games.cave.cats", value: 3 }
            ] },
            { labelKey: "games.cave.legs", segments: [
              { labelKey: "games.cave.ravens", value: 4 },
              { labelKey: "games.cave.cats", value: 12 }
            ] }
          ]
        });
        return;
      } catch (error) {
        MMA.clear(root);
      }
    }
    root.appendChild(MMA.el("p", { className: "subtitle", text: t(ctx, "games.cave.groupFormula") }));
  }

  function startCave(ctx, options) {
    var cleanup = [];
    var revealGrouping = !!(options && options.revealGrouping);
    var counts = { ravens: 0, cats: 0 };
    var feedback = makeFeedback();
    var animalYard = MMA.el("div", { className: "chain-model" });
    var tableBody = MMA.el("tbody");
    var groupArea = MMA.el("div", { className: "bar-model" });
    var reveal = button("magic-button", t(ctx, "games.cave.reveal"));
    var complete = button("magic-button", t(ctx, "games.shared.complete"));

    function heads() {
      return counts.ravens + counts.cats;
    }

    function legs() {
      return counts.ravens * 2 + counts.cats * 4;
    }

    function renderTable() {
      MMA.clear(tableBody);
      [
        { label: "games.cave.ravens", heads: counts.ravens, legs: counts.ravens * 2 },
        { label: "games.cave.cats", heads: counts.cats, legs: counts.cats * 4 }
      ].forEach(function (row) {
        tableBody.appendChild(MMA.el("tr", { children: [
          MMA.el("td", { text: t(ctx, row.label) }),
          MMA.el("td", { text: MMA.formatNumber(row.heads) }),
          MMA.el("td", { text: MMA.formatNumber(row.legs) })
        ] }));
      });
      tableBody.appendChild(MMA.el("tr", { children: [
        MMA.el("td", { text: t(ctx, "games.cave.total") }),
        MMA.el("td", { text: MMA.formatNumber(heads()) }),
        MMA.el("td", { text: MMA.formatNumber(legs()) })
      ] }));
    }

    function maybeReady() {
      if (counts.ravens === 2 && counts.cats === 3) {
        setFeedback(ctx, feedback, "games.cave.phase1Done", true);
        reveal.removeAttribute("disabled");
      }
    }

    function addAnimal(type, node) {
      counts[type] += 1;
      node.setAttribute("disabled", "disabled");
      ctx.play("click");
      ctx.animate(node, "bubble-pop");
      renderTable();
      maybeReady();
    }

    function renderAnimals() {
      MMA.clear(animalYard);
      [
        { type: "ravens", key: "games.cave.raven", mark: "🐦‍⬛" },
        { type: "ravens", key: "games.cave.raven", mark: "🐦‍⬛" },
        { type: "cats", key: "games.cave.cat", mark: "🐈" },
        { type: "cats", key: "games.cave.cat", mark: "🐈" },
        { type: "cats", key: "games.cave.cat", mark: "🐈" }
      ].forEach(function (animal) {
        var animalButton = button("operation-chip", animal.mark + " " + t(ctx, animal.key), { type: "button", "aria-label": t(ctx, animal.key) });
        cleanup.push(MMA.on(animalButton, "click", function () { addAnimal(animal.type, animalButton); }));
        animalYard.appendChild(animalButton);
      });
    }

    function revealGroups() {
      revealGrouping = true;
      renderGroupModel(ctx, groupArea);
      groupArea.appendChild(MMA.el("div", { className: "task-steps", children: [
        MMA.ui.taskQuestion("games.cave.groupTask"),
        MMA.ui.tipStrip("games.shared.example", "games.cave.groupFormula"),
        MMA.ui.tipStrip("games.shared.tip", "games.cave.headCheck"),
        MMA.ui.tipStrip("games.shared.tip", "games.cave.legCheck"),
        MMA.el("p", { className: "subtitle", text: t(ctx, "games.cave.bothAgree") }),
        MMA.el("p", { className: "hud-value", text: t(ctx, "games.cave.answer") })
      ] }));
      ctx.play("unlock");
      ctx.animate(groupArea, "badge-pop");
      setFeedback(ctx, feedback, "games.cave.bothAgree", true);
    }

    cleanup.push(MMA.on(reveal, "click", revealGroups));
    cleanup.push(MMA.on(complete, "click", function () {
      if (!revealGrouping) {
        setFeedback(ctx, feedback, "games.shared.tryAgain", false);
        return;
      }
      MMA.state.completeGame("cave", { stars: 3, completed: true });
      setFeedback(ctx, feedback, "games.cave.completed", true);
      ctx.play("star");
    }));
    reveal.setAttribute("disabled", "disabled");

    renderAnimals();
    renderTable();
    feedback.textContent = t(ctx, "games.cave.tally");
    if (revealGrouping) {
      revealGroups();
    }

    var table = MMA.el("table", { className: "cave-table", children: [
      MMA.el("caption", { text: t(ctx, "games.cave.tableTitle") }),
      MMA.el("thead", { children: [MMA.el("tr", { children: [
        MMA.el("th", { text: t(ctx, "games.cave.tableTitle") }),
        MMA.el("th", { text: t(ctx, "games.cave.heads") }),
        MMA.el("th", { text: t(ctx, "games.cave.legs") })
      ] })] }),
      tableBody
    ] });

    var tableWorkspace = MMA.el("div", { className: "workspace", children: [
      table,
      MMA.ui.workspaceCaption("games.cave.tableCaption")
    ] });
    var taskCard = MMA.ui.taskCard([
      MMA.ui.taskQuestion("games.cave.taskLine"),
      animalYard,
      MMA.el("div", { className: "screen-actions", children: [reveal, complete] }),
      groupArea,
      feedback
    ]);
    var screen = MMA.el("section", { className: "screen", children: [
      MMA.el("div", { className: "screen-header", children: [button("secondary-button", t(ctx, "games.shared.back"), { type: "button", "data-route": "map" }), MMA.languageToggle()] }),
      MMA.el("div", { className: "card", children: [
        MMA.el("p", { className: "kicker", text: t(ctx, "games.cave.kicker") }),
        MMA.el("h2", { text: t(ctx, "games.cave.title") }),
        MMA.el("p", { className: "subtitle", text: t(ctx, "games.cave.intro") }),
        MMA.ui.goalBanner("games.cave.mission"),
        MMA.ui.sceneImage("assets/cave.jpg"),
        tableWorkspace,
        taskCard,
        MMA.ui.tipStrip("games.shared.tip", "games.cave.guardrail")
      ] })
    ] });
    MMA.clear(ctx.root);
    ctx.root.appendChild(screen);
    ctx.animate(screen.querySelector(".card"), "card-enter");
    return { cleanup: function () { cleanup.forEach(function (off) { off(); }); } };
  }

  MMA.games.startCave = startCave;
  if (typeof MMA.registerGame === "function") {
    MMA.registerGame({ id: "cave", type: "microgame", titleKey: "games.cave.title", levelIds: ["L7"], route: "game/cave", render: function (ctx) { return MMA.games.startCave(ctx); } });
  }
  window.MMA = MMA;
}());
