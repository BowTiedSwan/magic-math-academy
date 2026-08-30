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

  function setFeedback(ctx, node, key, correct, vars) {
    node.className = "feedback " + (correct ? "is-correct" : "is-try-again");
    node.textContent = t(ctx, key, vars || {});
    ctx.animate(node, correct ? "correct-spark" : "gentle-shake");
    ctx.play(correct ? "correct" : "wrong");
  }

  function timeLabel(ctx, key) {
    return t(ctx, "games.flight." + key);
  }

  function startFlight(ctx, options) {
    var cleanup = [];
    var mode = options && options.mode === "reverse" ? "reverse" : "distance";
    var selectedSpeed = 50;
    var selectedTime = { key: "half", value: 0.5 };
    var total = 0;
    var completedLegs = 0;
    var reverseStep = 0;
    var required = [
      { speed: 50, time: { key: "half", value: 0.5 }, distance: 25, textKey: "games.flight.leg1" },
      { speed: 90, time: { key: "twoHours", value: 2 }, distance: 180, textKey: "games.flight.leg2" },
      { speed: 140, time: { key: "quarter", value: 0.25 }, distance: 35, textKey: "games.flight.leg3" }
    ];
    var speeds = [50, 90, 140];
    var times = [
      { key: "quarter", value: 0.25 },
      { key: "half", value: 0.5 },
      { key: "oneHour", value: 1 },
      { key: "twoHours", value: 2 }
    ];
    var feedback = makeFeedback();
    var broom = MMA.el("div", { className: "broom", attrs: { "aria-hidden": "true" } });
    var counter = MMA.el("strong", { className: "hud-value", text: t(ctx, "games.flight.counter", { km: "0" }) });
    var track = MMA.el("div", { className: "flight-track", children: [broom, counter] });
    var speedRow = MMA.el("div", { className: "chain-model" });
    var timeRow = MMA.el("div", { className: "chain-model" });
    var legList = MMA.el("div", { className: "task-steps" });
    var reverseBox = MMA.el("div", { className: "task-steps" });

    function moveBroom(distance) {
      var percent = Math.min(90, Math.max(0, Math.round((distance / 240) * 90)));
      broom.setAttribute("style", "transform: translateX(" + percent + "%);");
      counter.textContent = t(ctx, "games.flight.counter", { km: MMA.formatNumber(total) });
      ctx.animate(broom, "broom-fly");
    }

    function renderSpeedChips() {
      MMA.clear(speedRow);
      speedRow.appendChild(MMA.el("strong", { text: t(ctx, "games.flight.speed") }));
      speeds.forEach(function (speed) {
        var chip = button("operation-chip", String(speed));
        if (speed === selectedSpeed) {
          chip.setAttribute("aria-pressed", "true");
        }
        cleanup.push(MMA.on(chip, "click", function () {
          selectedSpeed = speed;
          ctx.play("click");
          renderSpeedChips();
        }));
        speedRow.appendChild(chip);
      });
    }

    function renderTimeChips() {
      MMA.clear(timeRow);
      timeRow.appendChild(MMA.el("strong", { text: t(ctx, "games.flight.time") }));
      times.forEach(function (time) {
        var chip = button("operation-chip", timeLabel(ctx, time.key));
        if (time.key === selectedTime.key) {
          chip.setAttribute("aria-pressed", "true");
        }
        cleanup.push(MMA.on(chip, "click", function () {
          selectedTime = time;
          ctx.play("click");
          renderTimeChips();
        }));
        timeRow.appendChild(chip);
      });
    }

    function renderLegs() {
      MMA.clear(legList);
      required.forEach(function (leg, index) {
        var fly = button(index === completedLegs ? "magic-button" : "secondary-button", t(ctx, "games.flight.flyLeg"), { type: "button", disabled: index === completedLegs ? false : "disabled" });
        cleanup.push(MMA.on(fly, "click", function () {
          if (selectedSpeed !== leg.speed || selectedTime.key !== leg.time.key) {
            setFeedback(ctx, feedback, "games.shared.tryAgain", false);
            return;
          }
          total += leg.distance;
          completedLegs += 1;
          moveBroom(total);
          setFeedback(ctx, feedback, "games.flight.legResult", true, { speed: leg.speed, time: timeLabel(ctx, leg.time.key), distance: leg.distance });
          renderLegs();
          if (completedLegs === required.length) {
            setFeedback(ctx, feedback, "games.flight.reached", true);
            MMA.state.completeGame("flight", { stars: 3, completed: true });
            ctx.play("star");
          }
        }));
        legList.appendChild(MMA.el("div", { className: "tip-strip", children: [MMA.el("span", { className: "tip-label", text: t(ctx, "games.flight.legLabel", { number: String(index + 1) }) }), MMA.el("p", { text: t(ctx, leg.textKey) }), fly] }));
      });
      legList.appendChild(MMA.el("p", { className: "subtitle", text: t(ctx, "games.flight.total", { total: MMA.formatNumber(total) }) }));
    }

    function renderReverse() {
      MMA.clear(reverseBox);
      reverseBox.appendChild(MMA.ui.taskQuestion("games.flight.reverseTaskLine"));
      ["reverseStep1", "reverseStep2", "reverseDone"].forEach(function (key, index) {
        var row = MMA.el("div", { className: "tip-strip", children: [
          MMA.el("span", { className: "tip-label", text: t(ctx, "games.shared.tip") + " " + String(index + 1) }),
          MMA.el("p", { text: reverseStep > index ? t(ctx, "games.flight." + key) : t(ctx, "games.shared.hint") })
        ] });
        reverseBox.appendChild(row);
      });
      var stepButton = button("magic-button", t(ctx, "games.shared.next"));
      cleanup.push(MMA.on(stepButton, "click", function () {
        reverseStep += 1;
        if (reverseStep >= 3) {
          setFeedback(ctx, feedback, "games.flight.reverseDone", true);
          MMA.state.completeGame("flight", { stars: 3, completed: true });
          ctx.play("star");
        } else {
          ctx.play("correct");
        }
        renderReverse();
      }));
      reverseBox.appendChild(stepButton);
    }

    var switchMode = button("secondary-button", mode === "distance" ? t(ctx, "games.flight.reverseMode") : t(ctx, "games.flight.distanceMode"));
    var active = { stop: null };
    var selfStopped = false;
    function stopSelf() {
      if (selfStopped) {
        return;
      }
      selfStopped = true;
      cleanup.forEach(function (off) { off(); });
    }
    cleanup.push(MMA.on(switchMode, "click", function () {
      stopSelf();
      if (typeof active.stop === "function") {
        active.stop();
        active.stop = null;
      }
      var result = MMA.games.startFlight(ctx, { mode: mode === "distance" ? "reverse" : "distance" });
      active.stop = result && typeof result.cleanup === "function" ? result.cleanup : null;
    }));

    renderSpeedChips();
    renderTimeChips();
    renderLegs();
    renderReverse();
    feedback.textContent = mode === "distance" ? t(ctx, "games.flight.legsGoal") : t(ctx, "games.flight.reverseIntro");

    var trackWorkspace = MMA.el("div", { className: "workspace", children: [
      track,
      MMA.ui.workspaceCaption("games.flight.trackCaption")
    ] });
    var taskCard = MMA.ui.taskCard(mode === "distance" ? [
      MMA.ui.taskQuestion("games.flight.taskLine"),
      speedRow,
      timeRow,
      legList,
      feedback
    ] : [
      reverseBox,
      feedback
    ]);
    var screen = MMA.el("section", {
      className: "screen",
      children: [
        MMA.el("div", { className: "screen-header", children: [button("secondary-button", t(ctx, "games.shared.back"), { type: "button", "data-route": "map" }), switchMode, MMA.languageToggle()] }),
        MMA.el("div", { className: "card", children: [
          MMA.el("p", { className: "kicker", text: t(ctx, "games.flight.kicker") }),
          MMA.el("h2", { text: t(ctx, "games.flight.title") }),
          MMA.el("p", { className: "subtitle", text: t(ctx, "games.flight.intro") }),
          MMA.ui.goalBanner(mode === "distance" ? "games.flight.mission" : "games.flight.reverseMission"),
          MMA.ui.sceneImage("assets/broom-flight.jpg"),
          trackWorkspace,
          taskCard,
          MMA.ui.tipStrip("games.shared.tip", "games.flight.timeTip")
        ] })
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

  MMA.games.startFlight = startFlight;
  if (typeof MMA.registerGame === "function") {
    MMA.registerGame({ id: "flight", type: "microgame", titleKey: "games.flight.title", levelIds: ["L7"], route: "game/flight", render: function (ctx) { return MMA.games.startFlight(ctx); } });
  }
  window.MMA = MMA;
}());
