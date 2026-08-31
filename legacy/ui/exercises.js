(function () {
  "use strict";

  var MMA = window.MMA;

  function text(key, vars) {
    return MMA.t ? MMA.t(key, vars) : key;
  }

  function tokenText(token) {
    return typeof token === "string" && token.indexOf(".") > -1 ? text(token) : String(token);
  }

  function applyStyles(node, styles) {
    Object.keys(styles || {}).forEach(function (name) {
      node.style[name] = styles[name];
    });
    return node;
  }

  function stack(children, gap) {
    return applyStyles(MMA.el("div", { children: children || [] }), {
      display: "grid",
      gap: gap || "var(--space-3)"
    });
  }

  function row(children) {
    return applyStyles(MMA.el("div", { children: children || [] }), {
      display: "flex",
      flexWrap: "wrap",
      gap: "var(--space-2)",
      alignItems: "center"
    });
  }

  function smallButton(labelKey, className) {
    return MMA.el("button", {
      className: className || "secondary-button",
      text: text(labelKey),
      attrs: { type: "button" }
    });
  }

  function setPressed(button, pressed) {
    button.setAttribute("aria-pressed", pressed ? "true" : "false");
    button.style.boxShadow = pressed ? "0 0 0 0.2rem rgba(53, 122, 87, 0.35)" : "";
    button.style.borderColor = pressed ? "var(--color-success)" : "";
  }

  function clearNode(root) {
    if (MMA.clear) {
      MMA.clear(root);
      return;
    }
    while (root.firstChild) {
      root.removeChild(root.firstChild);
    }
  }

  function renderSegment(segment, total) {
    var known = segment.value !== undefined && segment.value !== null && segment.value !== "?";
    var value = known ? Math.max(1, Number(segment.value) || 1) : 1;
    var label = segment.labelKey ? text(segment.labelKey) : known ? MMA.formatNumber(segment.value) : "?";
    var node = MMA.el("div", {
      className: "mma-model-segment" + (known ? "" : " mma-model-unknown") + (segment.className ? " " + segment.className : ""),
      children: [
        MMA.el("strong", { text: label }),
        MMA.el("span", { className: "muted", text: known ? MMA.formatNumber(segment.value) : "?" })
      ]
    });
    applyStyles(node, {
      flex: String(value) + " 1 " + (known && total ? Math.max(12, Math.round((value / total) * 100)) + "%" : "18%"),
      minHeight: "2.75rem",
      display: "grid",
      placeItems: "center",
      gap: "var(--space-1)",
      padding: "var(--space-2)",
      border: "0.125rem solid var(--line-soft)",
      borderRadius: "var(--radius-sm)",
      background: known ? "rgba(155, 232, 203, 0.34)" : "rgba(255, 183, 189, 0.34)",
      color: "var(--color-ink)",
      fontWeight: "900"
    });
    return node;
  }

  function renderBarModel(root, spec) {
    var config = spec || {};
    var model = MMA.el("div", { className: "bar-model" });
    if (config.titleKey) {
      model.appendChild(MMA.el("h3", { text: text(config.titleKey) }));
    }
    (config.bars || []).forEach(function (bar) {
      var segments = bar.segments || [];
      var total = segments.reduce(function (sum, segment) {
        return sum + (segment.value !== undefined && segment.value !== null && segment.value !== "?" ? Math.max(1, Number(segment.value) || 1) : 0);
      }, 0);
      var label = MMA.el("div", { className: "muted", text: bar.labelKey ? text(bar.labelKey) : "" });
      var strip = row(segments.map(function (segment) { return renderSegment(segment, total); }));
      applyStyles(strip, { alignItems: "stretch" });
      model.appendChild(stack([label, strip], "var(--space-2)"));
    });
    root.appendChild(model);
  }

  function comparisonRow(labelKey, value, width, isExtra) {
    var fill = MMA.el("div", {
      className: "mma-compare-fill",
      children: [
        MMA.el("strong", { text: text(labelKey) }),
        value !== undefined ? MMA.el("span", { text: MMA.formatNumber(value) }) : MMA.el("span", { text: "?" })
      ]
    });
    applyStyles(fill, {
      width: width + "%",
      minWidth: "34%",
      minHeight: "2.75rem",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "var(--space-2)",
      padding: "var(--space-2) var(--space-3)",
      border: "0.125rem solid var(--line-soft)",
      borderRadius: "var(--radius-sm)",
      background: isExtra ? "rgba(255, 216, 118, 0.42)" : "rgba(155, 232, 203, 0.34)",
      color: "var(--color-ink)",
      fontWeight: "900"
    });
    return fill;
  }

  function renderTwoBarComparison(root, spec) {
    var config = spec || {};
    var top = Number(config.topValue) || 0;
    var bottom = Number(config.bottomValue) || 0;
    var max = Math.max(top, bottom, 1);
    var topWidth = Math.max(36, Math.round((top / max) * 100));
    var bottomWidth = Math.max(36, Math.round((bottom / max) * 100));
    var model = MMA.el("div", { className: "two-bar-model" });
    model.appendChild(comparisonRow(config.topLabelKey, config.topValue, topWidth, false));
    model.appendChild(comparisonRow(config.bottomLabelKey, config.bottomValue, bottomWidth, false));
    if (config.differenceLabelKey) {
      var diff = Math.abs(top - bottom);
      model.appendChild(comparisonRow(config.differenceLabelKey, diff || undefined, Math.max(20, Math.round((diff / max) * 100)), true));
    }
    root.appendChild(model);
  }

  function renderChain(root, spec) {
    var config = spec || {};
    var steps = (config.steps || []).slice();
    var backward = config.mode === "backward";
    function chainLabel(labelKey, markerKey) {
      return MMA.el("strong", { className: "operation-chip" + (markerKey ? " has-marker" : ""), children: [
        MMA.el("span", { text: text(labelKey) }),
        markerKey ? MMA.el("span", { className: "chain-marker", text: text(markerKey) }) : null
      ] });
    }
    if (backward) {
      steps.reverse();
    }
    var nodes = [];
    nodes.push(chainLabel(backward ? config.endLabelKey : config.startLabelKey, backward ? config.endMarkerKey : config.startMarkerKey));
    steps.forEach(function (step) {
      nodes.push(MMA.el("span", { className: "muted", text: backward ? "←" : "→" }));
      nodes.push(MMA.el("span", { className: "operation-chip", text: text(backward ? step.inverseKey : step.forwardKey || step.opKey) }));
    });
    nodes.push(MMA.el("span", { className: "muted", text: backward ? "←" : "→" }));
    nodes.push(chainLabel(backward ? config.startLabelKey : config.endLabelKey, backward ? config.startMarkerKey : config.endMarkerKey));
    root.appendChild(MMA.el("div", { className: "chain-model", children: nodes }));
  }

  function renderRateLine(root, spec) {
    var config = spec || {};
    var model = MMA.el("div", { className: "bar-model" });
    if (config.titleKey) {
      model.appendChild(MMA.el("h3", { text: text(config.titleKey) }));
    }
    var track = applyStyles(MMA.el("div"), {
      display: "grid",
      gap: "var(--space-2)",
      borderLeft: "0.25rem solid var(--color-gold-500)",
      paddingLeft: "var(--space-3)"
    });
    (config.steps || []).forEach(function (step) {
      track.appendChild(MMA.el("div", { className: "feedback", text: text(step.key, step.vars || {}) }));
    });
    model.appendChild(track);
    root.appendChild(model);
  }

  function renderGroupTable(root, spec) {
    var config = spec || {};
    var table = MMA.el("table", { className: "cave-table" });
    var body = MMA.el("tbody");
    (config.rows || []).forEach(function (rowSpec) {
      body.appendChild(MMA.el("tr", { children: [
        MMA.el("th", { text: text(rowSpec.labelKey) }),
        MMA.el("td", { text: text(rowSpec.valueKey || rowSpec.value) })
      ] }));
    });
    table.appendChild(body);
    root.appendChild(table);
  }

  function renderPatternModel(root, pattern) {
    var model = MMA.el("div", { className: "bar-model" });
    model.appendChild(row((pattern || []).map(function (item, index) {
      return MMA.el("span", { className: "operation-chip", text: String(index + 1) + ": " + tokenText(item) });
    })));
    root.appendChild(model);
  }

  function renderVisual(root, item) {
    var spec = item && item.model;
    if (spec && spec.type === "two-bar") {
      renderTwoBarComparison(root, spec);
      return;
    }
    if (spec && spec.type === "chain") {
      renderChain(root, spec);
      return;
    }
    if (spec && spec.type === "rate-line") {
      renderRateLine(root, spec);
      return;
    }
    if (spec && spec.type === "group-table") {
      renderGroupTable(root, spec);
      return;
    }
    if (spec && spec.type === "pattern") {
      renderPatternModel(root, spec.pattern);
      return;
    }
    if (spec && spec.type === "bar") {
      renderBarModel(root, spec);
      return;
    }
    if (item && item.type === "pattern") {
      renderPatternModel(root, item.pattern);
      return;
    }
    if (item && item.type === "bar-builder") {
      renderBarModel(root, {
        titleKey: item.promptKey,
        bars: [{ labelKey: "content.ui.model", segments: (item.bars || []).map(function (bar) {
          return { labelKey: bar.labelKey, value: bar.value === undefined ? "?" : bar.value };
        }) }]
      });
      return;
    }
    root.appendChild(MMA.el("div", { className: "hint-box", text: text("content.ui.structureHint") }));
  }

  function starsFor(result) {
    var wrong = Math.max(0, result.attempts - result.correctFirstTry);
    return result.total > 0 && result.correctFirstTry >= result.total ? 3 : wrong <= 2 ? 2 : 1;
  }

  function normalizeAnswer(value) {
    return String(value).trim().toLowerCase().replace(/\s+/g, " ");
  }

  function numericMatches(value, answer, tolerance) {
    if (typeof answer === "number") {
      var raw = String(value).trim();
      var cleaned = Number.isInteger(answer)
        ? raw.replace(/\s/g, "").replace(/,/g, "")
        : raw.replace(/\s/g, "").replace(",", ".");
      var parsed = Number(cleaned);
      if (isNaN(parsed)) {
        return false;
      }
      return Math.abs(parsed - answer) <= (tolerance || 0);
    }
    return normalizeAnswer(value).replace(/\s*,\s*/g, ",") === normalizeAnswer(answer).replace(/\s*,\s*/g, ",");
  }

  function renderTranslate(item, controls, cleanup) {
    var selected = null;
    var buttons = (item.choices || []).map(function (choice) {
      var button = MMA.el("button", { className: "operation-chip", text: text(choice.key), attrs: { type: "button" } });
      cleanup.push(MMA.on(button, "click", function () {
        selected = choice.op;
        buttons.forEach(function (other) { setPressed(other, other === button); });
      }));
      return button;
    });
    controls.appendChild(row(buttons));
    return function () { return selected === item.answer; };
  }

  function renderNumeric(item, controls) {
    var inputId = MMA.uid("answer");
    var input = MMA.el("input", {
      attrs: { id: inputId, type: "text", inputmode: "decimal", autocomplete: "off", "aria-label": text("content.ui.answerLabel") }
    });
    applyStyles(input, {
      minHeight: "2.75rem",
      width: "min(18rem, 100%)",
      padding: "var(--space-3)",
      border: "0.125rem solid var(--line-soft)",
      borderRadius: "var(--radius-md)",
      color: "var(--color-ink)",
      background: "rgba(255, 255, 255, 0.72)"
    });
    var unit = item.unitKey ? MMA.el("strong", { text: text(item.unitKey) }) : null;
    controls.appendChild(row([MMA.el("label", { attrs: { for: inputId }, text: text("content.ui.answerLabel") }), input, unit]));
    return {
      check: function () { return numericMatches(input.value, item.answer, item.tolerance); },
      input: input
    };
  }

  function renderBarBuilder(item, controls, cleanup) {
    var selected = null;
    var buttons = (item.bars || []).map(function (bar) {
      var label = text(bar.labelKey) + (bar.value !== undefined ? " = " + MMA.formatNumber(bar.value) : " = ?");
      var button = MMA.el("button", { className: "operation-chip", text: label, attrs: { type: "button" } });
      cleanup.push(MMA.on(button, "click", function () {
        selected = bar.id;
        buttons.forEach(function (other) { setPressed(other, other === button); });
      }));
      return button;
    });
    controls.appendChild(row(buttons));
    return function () { return String(selected) === String(item.answer && item.answer.barId); };
  }

  function renderOrderOperations(item, controls, cleanup) {
    var selected = [];
    var chosen = MMA.el("div", { className: "hint-box", text: text("content.ui.chosenOrder") });
    var buttons = (item.operations || []).map(function (operation) {
      var button = MMA.el("button", { className: "operation-chip", text: text(operation.labelKey), attrs: { type: "button" } });
      cleanup.push(MMA.on(button, "click", function () {
        if (selected.indexOf(operation.id) > -1) {
          selected = selected.filter(function (id) { return id !== operation.id; });
          setPressed(button, false);
        } else {
          selected.push(operation.id);
          setPressed(button, true);
        }
        chosen.textContent = text("content.ui.chosenOrder") + " " + selected.join(" → ");
      }));
      return button;
    });
    controls.appendChild(row(buttons));
    controls.appendChild(chosen);
    return function () { return selected.join("|") === (item.answerOrder || []).join("|"); };
  }

  function renderMatchPairs(item, controls, cleanup) {
    var activeLeft = null;
    var matches = {};
    var feedback = MMA.el("div", { className: "hint-box", text: text("content.ui.matchPrompt") });
    var leftButtons = (item.pairs || []).map(function (pair) {
      var button = MMA.el("button", { className: "operation-chip", text: text(pair.leftKey), attrs: { type: "button" } });
      cleanup.push(MMA.on(button, "click", function () {
        activeLeft = pair.leftKey;
        leftButtons.forEach(function (other) { setPressed(other, other === button); });
      }));
      return button;
    });
    var rightButtons = MMA.shuffle(item.pairs || []).map(function (pair) {
      var button = MMA.el("button", { className: "operation-chip", text: text(pair.rightKey), attrs: { type: "button" } });
      cleanup.push(MMA.on(button, "click", function () {
        if (!activeLeft) {
          feedback.textContent = text("content.ui.pickLeftFirst");
          return;
        }
        matches[activeLeft] = pair.rightKey;
        feedback.textContent = text("content.ui.matchedCount", { count: Object.keys(matches).length, total: item.pairs.length });
      }));
      return button;
    });
    controls.appendChild(stack([row(leftButtons), row(rightButtons), feedback]));
    return function () {
      return (item.pairs || []).every(function (pair) { return matches[pair.leftKey] === pair.rightKey; });
    };
  }

  function renderPattern(item, controls) {
    var inputs = (item.positions || []).map(function (position) {
      var input = MMA.el("input", { attrs: { type: "text", autocomplete: "off", "aria-label": text("content.ui.positionAnswer", { position: position }) } });
      applyStyles(input, {
        minHeight: "2.75rem",
        width: "7rem",
        padding: "var(--space-2)",
        border: "0.125rem solid var(--line-soft)",
        borderRadius: "var(--radius-sm)",
        textAlign: "center"
      });
      return { position: position, input: input };
    });
    controls.appendChild(row(inputs.map(function (entry) {
      return stack([MMA.el("label", { text: text("content.ui.positionLabel", { position: entry.position }) }), entry.input], "var(--space-1)");
    })));
    return {
      check: function () {
        return inputs.every(function (entry, index) {
          return normalizeAnswer(entry.input.value) === normalizeAnswer(tokenText(item.answers[index]));
        });
      },
      input: inputs[0] && inputs[0].input
    };
  }

  function renderItemControls(item, controls, cleanup) {
    if (item.type === "translate-mcq") {
      return { check: renderTranslate(item, controls, cleanup) };
    }
    if (item.type === "numeric") {
      return renderNumeric(item, controls, cleanup);
    }
    if (item.type === "bar-builder") {
      return { check: renderBarBuilder(item, controls, cleanup) };
    }
    if (item.type === "order-operations") {
      return { check: renderOrderOperations(item, controls, cleanup) };
    }
    if (item.type === "match-pairs") {
      return { check: renderMatchPairs(item, controls, cleanup) };
    }
    if (item.type === "pattern") {
      return renderPattern(item, controls, cleanup);
    }
    controls.appendChild(MMA.el("div", { className: "feedback is-try-again", text: text("content.ui.unsupported") }));
    return { check: function () { return false; } };
  }

  function renderSet(ctx, config) {
    var cleanup = [];
    var items = (config && config.items ? config.items : []).slice();
    var index = 0;
    var result = { total: items.length, correct: 0, correctFirstTry: 0, attempts: 0, hintsUsed: 0 };
    var itemAttempts = 0;
    var shownHints = 0;
    var modelShown = false;
    var showMeAdded = false;
    var setRoot = MMA.el("section", { className: "screen" });
    ctx.root.appendChild(setRoot);

    function finish() {
      clearNode(setRoot);
      var starCount = starsFor(result);
      var card = MMA.el("div", { className: "exercise-card", children: [
        MMA.el("p", { className: "kicker", text: text("content.ui.setCompleteKicker") }),
        MMA.el("h2", { text: text("content.ui.setCompleteTitle") }),
        MMA.el("p", { className: "subtitle", text: text("content.ui.setCompleteBody", { correct: result.correct, total: result.total }) }),
        MMA.el("div", { className: "star-row", text: text("content.ui.starsEarned", { stars: starCount }) })
      ] });
      setRoot.appendChild(card);
      ctx.animate(card, "card-enter");
      if (typeof config.onComplete === "function") {
        config.onComplete(result);
      }
    }

    function showNextHint(hintBox, item) {
      var hints = item.hints || [];
      if (shownHints < hints.length) {
        shownHints += 1;
        result.hintsUsed += 1;
      }
      clearNode(hintBox);
      hintBox.appendChild(MMA.el("span", { className: "tip-label", text: text("games.shared.tip") }));
      hintBox.appendChild(stack(hints.slice(0, shownHints).map(function (hintKey, hintIndex) {
        return MMA.el("p", { className: "muted", text: text("content.ui.hintNumber", { number: hintIndex + 1 }) + " " + text(hintKey) });
      })));
    }

    function renderWalkthrough(container, item, continueButton) {
      clearNode(container);
      var steps = (item.hints || []).slice();
      steps.push("content.ui.walkthroughFinish");
      var stepIndex = 0;
      var body = MMA.el("p", { className: "subtitle", text: text(steps[0]) });
      var next = smallButton("content.ui.nextStep");
      var visual = MMA.el("div");
      renderVisual(visual, item);
      container.appendChild(stack([visual, body, next]));
      cleanup.push(MMA.on(next, "click", function () {
        stepIndex += 1;
        if (stepIndex >= steps.length) {
          continueButton.classList.remove("hidden");
          container.appendChild(continueButton);
          next.disabled = true;
          return;
        }
        body.textContent = text(steps[stepIndex]);
      }));
    }

    function renderCurrent() {
      clearNode(setRoot);
      itemAttempts = 0;
      shownHints = 0;
      modelShown = false;
      var item = items[index];
      if (!item) {
        finish();
        return;
      }
      var progress = MMA.el("p", { className: "kicker", text: text("content.ui.exerciseProgress", { current: index + 1, total: items.length }) });
      var controls = stack([]);
      var feedback = MMA.el("div", { className: "feedback hidden", text: "" });
      var hintBox = MMA.ui.tipStrip("games.shared.tip", "content.ui.hintsAlways");
      var modelBox = MMA.el("div", { className: "workspace" });
      var checker = renderItemControls(item, controls, cleanup);
      var hintButton = smallButton("content.ui.hintButton");
      var submitButton = smallButton("content.ui.checkButton", "magic-button");
      var continueButton = smallButton("content.ui.continueButton", "magic-button hidden");
      var walkthroughBox = MMA.el("div");
      var actionRow = row([hintButton, submitButton, continueButton]);
      renderVisual(modelBox, item);
      modelBox.appendChild(MMA.ui.workspaceCaption("content.ui.workspaceCaption"));
      modelShown = true;
      var card = MMA.el("div", { className: "exercise-card", children: [
        config.titleKey ? MMA.el("div", { className: "title-block", children: [
          MMA.el("h2", { text: text(config.titleKey) }),
          config.subtitleKey ? MMA.el("p", { className: "subtitle", text: text(config.subtitleKey) }) : null
        ] }) : null,
        config.goalKey ? MMA.ui.goalBanner(config.goalKey) : null,
        modelBox,
        MMA.ui.taskCard([
          progress,
          MMA.el("p", { className: "task-question", text: text(item.promptKey) }),
          controls,
          hintBox,
          feedback,
          walkthroughBox,
          actionRow
        ])
      ] });
      setRoot.appendChild(card);
      ctx.animate(card, "card-enter");
      cleanup.push(MMA.on(hintButton, "click", function () {
        showNextHint(hintBox, item);
      }));
      cleanup.push(MMA.on(continueButton, "click", function () {
        index += 1;
        renderCurrent();
      }));
      cleanup.push(MMA.on(submitButton, "click", function () {
        var ok = checker.check();
        itemAttempts += 1;
        result.attempts += 1;
        feedback.classList.remove("hidden", "is-correct", "is-try-again");
        if (ok) {
          result.correct += 1;
          if (itemAttempts === 1) {
            result.correctFirstTry += 1;
          }
          feedback.classList.add("is-correct");
          feedback.textContent = text("content.ui.correctFeedback");
          ctx.play("correct");
          submitButton.disabled = true;
          hintButton.disabled = true;
          continueButton.classList.remove("hidden");
          ctx.animate(feedback, "correct-spark");
          return;
        }
        feedback.classList.add("is-try-again");
        feedback.textContent = text(itemAttempts === 1 ? "content.ui.wrongFirst" : "content.ui.wrongAgain");
        ctx.play("wrong");
        ctx.animate(card, "gentle-shake");
        if (itemAttempts === 1 && !modelShown) {
          renderVisual(modelBox, item);
          modelShown = true;
        } else if (itemAttempts === 2) {
          showNextHint(hintBox, item);
        } else if (itemAttempts >= 3 && !showMeAdded) {
          showMeAdded = true;
          var showMe = smallButton("content.ui.showMeButton", "magic-button");
          walkthroughBox.appendChild(showMe);
          cleanup.push(MMA.on(showMe, "click", function () {
            showMe.disabled = true;
            renderWalkthrough(walkthroughBox, item, continueButton);
          }));
        }
      }));
      if (checker.input) {
        cleanup.push(MMA.on(checker.input, "keydown", function (event) {
          if (event.key === "Enter") {
            submitButton.click();
          }
        }));
        checker.input.focus();
      }
    }

    renderCurrent();
    return { cleanup: function () { cleanup.forEach(function (off) { off(); }); } };
  }

  function visualForSlide(root, slide) {
    if (slide.visual === "word-cards") {
      root.appendChild(row(["content.op.plus", "content.op.minus", "content.op.times", "content.op.divide", "content.op.compare"].map(function (key) {
        return MMA.el("span", { className: "operation-chip", text: text(key) });
      })));
      return;
    }
    if (slide.visual === "bar") {
      renderBarModel(root, { titleKey: "content.visual.barTitle", bars: [{ labelKey: "content.visual.whole", segments: [{ labelKey: "content.visual.part", value: 263 }, { labelKey: "content.visual.unknown", value: "?" }] }] });
      return;
    }
    if (slide.visual === "two-bar") {
      renderTwoBarComparison(root, { topLabelKey: "content.visual.longer", bottomLabelKey: "content.visual.shorter", differenceLabelKey: "content.visual.difference", topValue: 38, bottomValue: 30 });
      return;
    }
    if (slide.visual === "chain") {
      renderChain(root, { startLabelKey: "content.visual.startUnknown", endLabelKey: "content.visual.end14", mode: slide.mode || "forward", steps: [{ forwardKey: "content.chain.plus3", inverseKey: "content.chain.minus3" }, { forwardKey: "content.chain.times2", inverseKey: "content.chain.divide2" }] });
      return;
    }
    if (slide.visual === "rate-line") {
      renderRateLine(root, { titleKey: "content.visual.rateTitle", steps: [{ key: "content.visual.rateHalf" }, { key: "content.visual.rateTwo" }, { key: "content.visual.rateQuarter" }] });
      return;
    }
    if (slide.visual === "group-table") {
      renderGroupTable(root, { rows: [{ labelKey: "content.visual.group", valueKey: "content.visual.groupValue" }, { labelKey: "content.visual.heads", valueKey: "content.visual.headsValue" }, { labelKey: "content.visual.legs", valueKey: "content.visual.legsValue" }] });
      return;
    }
    if (slide.visual === "pattern") {
      renderPatternModel(root, ["🦇", "🐈‍⬛", "🦇", "🐈‍⬛"]);
    }
  }

  function renderLesson(ctx, config) {
    var cleanup = [];
    var slideIndex = 0;
    var slides = (config.slides || []).slice();
    var screen = MMA.el("section", { className: "screen" });
    var header = MMA.el("div", { className: "screen-header", children: [
      MMA.el("button", { className: "secondary-button", text: text("core.backToMap"), attrs: { type: "button", "data-route": "map" } }),
      MMA.languageToggle()
    ] });
    var content = MMA.el("div", { className: "lesson-content" });
    screen.appendChild(header);
    screen.appendChild(content);
    ctx.root.appendChild(screen);

    function finalSummary(result) {
      var stars = MMA.state.completeLevel(config.levelId, result);
      clearNode(content);
      var card = MMA.el("div", { className: "exercise-card", children: [
        MMA.el("p", { className: "kicker", text: text("content.ui.lessonCompleteKicker") }),
        MMA.el("h2", { text: text("content.ui.lessonCompleteTitle") }),
        MMA.el("p", { className: "subtitle", text: text("content.ui.lessonCompleteBody", { stars: stars }) }),
        MMA.el("div", { className: "star-row", text: text("content.ui.starsEarned", { stars: stars }) }),
        MMA.el("button", { className: "magic-button", text: text("core.backToMap"), attrs: { type: "button", "data-route": "map" } })
      ] });
      content.appendChild(card);
      ctx.play("star");
      ctx.animate(card, "card-enter");
    }

    function startExercises() {
      clearNode(content);
      var exerciseCtx = {
        root: content,
        t: ctx.t,
        animate: ctx.animate,
        play: ctx.play,
        navigate: ctx.navigate
      };
      var set = renderSet(exerciseCtx, { id: config.levelId + "-set", levelId: config.levelId, titleKey: config.titleKey, subtitleKey: config.subtitleKey, goalKey: config.goalKey, items: config.exercises || [], onComplete: finalSummary });
      cleanup.push(set.cleanup);
    }

    function renderSlide() {
      clearNode(content);
      var slide = slides[slideIndex];
      var visual = MMA.el("div");
      visualForSlide(visual, slide || {});
      var dotsRow = MMA.el("div", { className: "lesson-dots", children: slides.map(function (_, dotIndex) {
        return MMA.el("span", { className: "star-row", text: dotIndex === slideIndex ? "★" : "☆" });
      }) });
      var prev = smallButton("content.ui.previousSlide");
      var next = smallButton(slideIndex === slides.length - 1 ? "content.ui.startExercises" : "content.ui.nextSlide", "magic-button");
      prev.disabled = slideIndex === 0;
      cleanup.push(MMA.on(prev, "click", function () {
        slideIndex = Math.max(0, slideIndex - 1);
        renderSlide();
      }));
      cleanup.push(MMA.on(next, "click", function () {
        if (slideIndex === slides.length - 1) {
          startExercises();
          return;
        }
        slideIndex += 1;
        renderSlide();
      }));
      var card = MMA.el("div", { className: "lesson-slide", children: [
        dotsRow,
        MMA.el("p", { className: "kicker", text: text("content.ui.lessonKicker") }),
        MMA.el("h2", { text: text(slide.titleKey) }),
        MMA.el("p", { className: "subtitle", text: text(slide.bodyKey) }),
        visual,
        row([prev, next])
      ] });
      content.appendChild(card);
      ctx.animate(card, "card-enter");
    }

    renderSlide();
    return { cleanup: function () { cleanup.forEach(function (off) { off(); }); } };
  }

  MMA.models = {
    renderBarModel: renderBarModel,
    renderTwoBarComparison: renderTwoBarComparison,
    renderChain: renderChain
  };
  MMA.exercises = { renderSet: renderSet };
  MMA.lessons = { renderLesson: renderLesson };
  window.MMA = MMA;
}());
