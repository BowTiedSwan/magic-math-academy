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

  function parseNumber(value) {
    return Number(String(value || "").replace(/\s/g, "").replace(",", "."));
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

  function makeChip(ctx, op, disabled) {
    return button("operation-chip", t(ctx, op.labelKey), { type: "button", disabled: disabled ? "disabled" : false });
  }

  function applyOp(value, op) {
    if (op.kind === "add") {
      return value + op.value;
    }
    if (op.kind === "sub") {
      return value - op.value;
    }
    if (op.kind === "mul") {
      return value * op.value;
    }
    return value / op.value;
  }

  function textbookForwardOps() {
    var ops = [];
    var i;
    for (i = 0; i < 4; i += 1) {
      ops.push({ kind: "sub", value: 20, labelKey: "games.potion.chip.minus20" });
    }
    for (i = 0; i < 2; i += 1) {
      ops.push({ kind: "div", value: 2, labelKey: "games.potion.chip.divide2" });
    }
    for (i = 0; i < 3; i += 1) {
      ops.push({ kind: "add", value: 3, labelKey: "games.potion.chip.plus3" });
    }
    return ops;
  }

  function textbookUndoOps() {
    var ops = [];
    var i;
    for (i = 0; i < 3; i += 1) {
      ops.push({ kind: "sub", value: 3, labelKey: "games.potion.chip.minus3", explainKey: "games.potion.explain.minus3" });
    }
    for (i = 0; i < 2; i += 1) {
      ops.push({ kind: "mul", value: 2, labelKey: "games.potion.chip.times2", explainKey: "games.potion.explain.times2" });
    }
    for (i = 0; i < 4; i += 1) {
      ops.push({ kind: "add", value: 20, labelKey: "games.potion.chip.plus20", explainKey: "games.potion.explain.plus20" });
    }
    return ops;
  }

  function renderChainFallback(ctx, root, mode) {
    var forward = textbookForwardOps();
    var undo = textbookUndoOps();
    var steps = forward.map(function (op, index) {
      return {
        opKey: op.labelKey,
        forwardKey: forward[index].labelKey,
        inverseKey: undo[undo.length - 1 - index] ? undo[undo.length - 1 - index].labelKey : op.labelKey
      };
    });
    if (MMA.models && typeof MMA.models.renderChain === "function") {
      try {
        MMA.models.renderChain(root, {
          startLabelKey: "games.potion.mysteryStart",
          startMarkerKey: "games.potion.startMarker",
          steps: steps,
          endLabelKey: "games.potion.knownEnd",
          endMarkerKey: "games.potion.endMarker",
          mode: mode
        });
        return;
      } catch (error) {
        MMA.clear(root);
      }
    }
    root.appendChild(MMA.el("p", { className: "muted", text: mode === "backward" ? t(ctx, "games.potion.rightToLeft") : t(ctx, "games.potion.forwardGoal") }));
  }

  function startPotion(ctx, options) {
    var cleanup = [];
    var timers = [];
    var config = options || {};
    var mode = config.mode === "forward" ? "forward" : "undo";
    var forwardOps = textbookForwardOps();
    var undoOps = textbookUndoOps();
    var activeOps = mode === "forward" ? forwardOps : undoOps;
    var current = mode === "forward" ? 116 : 18;
    var index = 0;
    var completed = false;

    function stopTimers() {
      timers.forEach(function (id) { window.clearTimeout(id); });
      timers = [];
    }

    var feedback = makeFeedback();
    var number = MMA.el("strong", { className: "hud-value", text: MMA.formatNumber(current) });
    var machine = MMA.el("div", {
      className: "potion-machine",
      children: [
        MMA.el("p", { className: "kicker", text: mode === "forward" ? t(ctx, "games.potion.forward") : t(ctx, "games.potion.undo") }),
        MMA.el("h3", { text: t(ctx, "games.potion.currentAge", { age: MMA.formatNumber(current) }) }),
        MMA.el("div", { className: "hud-row", children: [number, MMA.el("span", { className: "star-row", attrs: { "aria-hidden": "true" }, children: ["○", "○", "○"] })] })
      ]
    });
    var chipRow = MMA.el("div", { className: "chain-model potion-chip-row" + (mode === "undo" ? " is-undo" : "") });
    var model = MMA.el("div", { className: "chain-model" });
    var answerInput = MMA.el("input", { attrs: { type: "text", inputmode: "decimal", "aria-label": t(ctx, "games.potion.revealLabel") } });
    var checkAnswer = button("magic-button", t(ctx, "boss.check"));
    var guide = button("secondary-button", t(ctx, "games.shared.showMe"));
    var reset = button("secondary-button", t(ctx, "games.shared.reset"));
    var switchMode = button("secondary-button", mode === "forward" ? t(ctx, "games.potion.undo") : t(ctx, "games.potion.forward"));

    function refreshNumber() {
      number.textContent = MMA.formatNumber(current);
      machine.querySelector("h3").textContent = t(ctx, "games.potion.currentAge", { age: MMA.formatNumber(current) });
      ctx.animate(machine, "cauldron-glow");
    }

    function finishIfReady() {
      if (mode === "forward" && index >= activeOps.length) {
        completed = true;
        setFeedback(ctx, feedback, "games.potion.forwardDone", true);
      }
      if (mode === "undo" && index >= activeOps.length) {
        answerInput.value = String(current);
        setFeedback(ctx, feedback, "games.potion.wellDone", true);
      }
    }

    function renderChips() {
      MMA.clear(chipRow);
      activeOps.forEach(function (op, opIndex) {
        var chip = makeChip(ctx, op, opIndex !== index || completed);
        if (opIndex < index) {
          chip.className += " is-complete";
        }
        cleanup.push(MMA.on(chip, "click", function () {
          if (opIndex !== index || completed) {
            return;
          }
          current = applyOp(current, op);
          index += 1;
          ctx.play("click");
          ctx.animate(chip, "bubble-pop");
          refreshNumber();
          renderChips();
          finishIfReady();
        }));
        chipRow.appendChild(chip);
      });
    }

    function guideStep(stepIndex) {
      var op = activeOps[stepIndex];
      if (!op) {
        finishIfReady();
        return;
      }
      var before = current;
      current = applyOp(current, op);
      index = stepIndex + 1;
      feedback.className = "feedback";
      feedback.textContent = t(ctx, "games.potion.walkStep", { before: MMA.formatNumber(before), op: t(ctx, op.labelKey), after: MMA.formatNumber(current) }) + " " + (op.explainKey ? t(ctx, op.explainKey) : "");
      refreshNumber();
      renderChips();
      ctx.play("click");
    }

    cleanup.push(MMA.on(guide, "click", function () {
      stopTimers();
      current = mode === "forward" ? 116 : 18;
      index = 0;
      renderChips();
      feedback.className = "feedback";
      feedback.textContent = t(ctx, "games.potion.walkStart");
      activeOps.forEach(function (_, stepIndex) {
        timers.push(window.setTimeout(function () { guideStep(stepIndex); }, 480 * (stepIndex + 1)));
      });
    }));
    cleanup.push(MMA.on(reset, "click", function () {
      stopTimers();
      current = mode === "forward" ? 116 : 18;
      index = 0;
      completed = false;
      feedback.className = "feedback";
      feedback.textContent = mode === "forward" ? t(ctx, "games.potion.forwardGoal") : t(ctx, "games.potion.undoGoal");
      answerInput.value = "";
      refreshNumber();
      renderChips();
    }));
    var active = { stop: null };
    var selfStopped = false;
    function stopSelf() {
      if (selfStopped) {
        return;
      }
      selfStopped = true;
      stopTimers();
      cleanup.forEach(function (off) { off(); });
    }
    cleanup.push(MMA.on(switchMode, "click", function () {
      stopSelf();
      if (typeof active.stop === "function") {
        active.stop();
        active.stop = null;
      }
      var result = MMA.games.startPotion(ctx, { mode: mode === "forward" ? "undo" : "forward" });
      active.stop = result && typeof result.cleanup === "function" ? result.cleanup : null;
    }));
    cleanup.push(MMA.on(checkAnswer, "click", function () {
      if (parseNumber(answerInput.value) === 116) {
        setFeedback(ctx, feedback, "games.potion.wellDone", true);
        MMA.state.completeGame("potion", { stars: 3, completed: true });
        ctx.play("star");
        ctx.animate(machine, "float-star");
        return;
      }
      setFeedback(ctx, feedback, "games.shared.tryAgain", false);
    }));

    renderChainFallback(ctx, model, mode === "undo" ? "backward" : "forward");
    renderChips();
    feedback.textContent = mode === "forward" ? t(ctx, "games.potion.forwardGoal") : t(ctx, "games.potion.undoGoal");

    var modelWorkspace = MMA.el("div", { className: "workspace", children: [
      model,
      MMA.el("p", { className: "arrow-caption", text: t(ctx, "games.potion.arrowCaption") }),
      MMA.ui.workspaceCaption("games.potion.mapCaption")
    ] });
    var machineWorkspace = MMA.el("div", { className: "workspace", children: [
      machine,
      MMA.ui.workspaceCaption("games.potion.machineCaption")
    ] });
    var taskCard = MMA.ui.taskCard([
      MMA.ui.taskQuestion("games.potion.revealQuestion"),
      MMA.el("ol", { className: "task-steps", children: [
        MMA.el("li", { text: t(ctx, mode === "undo" ? "games.potion.taskStep1" : "games.potion.forwardTaskStep1") }),
        MMA.el("li", { text: t(ctx, "games.potion.taskStep2") })
      ] }),
      chipRow,
      MMA.el("label", { className: "field-stack", children: [MMA.el("span", { className: "muted", text: t(ctx, "games.potion.revealLabel") }), answerInput] }),
      checkAnswer,
      feedback
    ]);

    var screen = MMA.el("section", {
      className: "screen",
      children: [
        MMA.el("div", { className: "screen-header", children: [button("secondary-button", t(ctx, "games.shared.back"), { type: "button", "data-route": "map" }), switchMode, MMA.languageToggle()] }),
        MMA.el("div", {
          className: "card",
          children: [
            MMA.el("p", { className: "kicker", text: t(ctx, "games.potion.kicker") }),
            MMA.el("h2", { text: t(ctx, "games.potion.title") }),
            MMA.el("p", { className: "subtitle", text: t(ctx, "games.potion.intro") }),
            MMA.ui.goalBanner(mode === "undo" ? "games.potion.mission" : "games.potion.forwardMission"),
            MMA.ui.tipStrip("games.shared.example", "games.potion.cleanPreset"),
            MMA.ui.sceneImage("assets/cauldron.jpg"),
            modelWorkspace,
            machineWorkspace,
            taskCard,
            MMA.el("div", { className: "screen-actions", children: [guide, reset] }),
            mode === "undo" ? null : MMA.ui.tipStrip("games.shared.tip", "games.potion.forwardGoal")
          ]
        })
      ]
    });
    MMA.clear(ctx.root);
    ctx.root.appendChild(screen);
    ctx.animate(screen.querySelector(".card"), "card-enter");

    return { cleanup: function () {
      if (typeof active.stop === "function") {
        active.stop();
        active.stop = null;
      }
      stopSelf();
    } };
  }

  MMA.games.startPotion = startPotion;
  if (typeof MMA.registerGame === "function") {
    MMA.registerGame({ id: "potion", type: "microgame", titleKey: "games.potion.title", levelIds: ["L7"], route: "game/potion", render: function (ctx) { return MMA.games.startPotion(ctx); } });
  }
  window.MMA = MMA;
}());
