(function () {
  "use strict";

  var MMA = window.MMA;

  function slide(levelId, number, visual, mode) {
    return {
      titleKey: "content." + levelId + ".slide" + number + ".title",
      bodyKey: "content." + levelId + ".slide" + number + ".body",
      visual: visual,
      mode: mode
    };
  }

  function itemKey(levelId, itemId, part) {
    return "content." + levelId + "." + itemId + "." + part;
  }

  function hints(levelId, itemId, count) {
    var keys = [];
    for (var i = 1; i <= count; i += 1) {
      keys.push(itemKey(levelId, itemId, "hint" + i));
    }
    return keys;
  }

  function translate(levelId, itemId, choices, answer) {
    return { id: itemId, type: "translate-mcq", promptKey: itemKey(levelId, itemId, "prompt"), choices: choices, answer: answer, hints: hints(levelId, itemId, 3) };
  }

  function numeric(levelId, itemId, answer, unitKey, model) {
    return { id: itemId, type: "numeric", promptKey: itemKey(levelId, itemId, "prompt"), answer: answer, unitKey: unitKey, hints: hints(levelId, itemId, 3), model: model };
  }

  function bar(levelId, itemId, bars, answerBarId, model) {
    return { id: itemId, type: "bar-builder", promptKey: itemKey(levelId, itemId, "prompt"), bars: bars, answer: { barId: answerBarId }, hints: hints(levelId, itemId, 3), model: model };
  }

  function order(levelId, itemId, operations, answerOrder) {
    return { id: itemId, type: "order-operations", promptKey: itemKey(levelId, itemId, "prompt"), operations: operations, answerOrder: answerOrder, hints: hints(levelId, itemId, 3), model: { type: "chain", startLabelKey: "content.visual.startUnknown", endLabelKey: "content.visual.endNumber", mode: "backward", steps: operations.map(function (operation) { return { forwardKey: operation.forwardKey, inverseKey: operation.labelKey }; }) } };
  }

  function match(levelId, itemId, pairs) {
    return { id: itemId, type: "match-pairs", promptKey: itemKey(levelId, itemId, "prompt"), pairs: pairs, hints: hints(levelId, itemId, 3) };
  }

  function level(config) {
    MMA.registerLevel({
      id: config.id,
      order: config.order,
      titleKey: "content." + config.id + ".title",
      subtitleKey: "content." + config.id + ".subtitle",
      conceptKey: "content." + config.id + ".concept",
      goalKey: "content." + config.id + ".goal",
      icon: config.icon,
      render: function (ctx) {
        return MMA.lessons.renderLesson(ctx, {
          levelId: config.id,
          titleKey: "content." + config.id + ".title",
          subtitleKey: "content." + config.id + ".subtitle",
          goalKey: "content." + config.id + ".goal",
          slides: config.slides,
          exercises: config.exercises
        });
      }
    });
  }

  var opChoices = [
    { key: "content.choice.plus", op: "+" },
    { key: "content.choice.minus", op: "-" },
    { key: "content.choice.times", op: "x" },
    { key: "content.choice.divide", op: ":" },
    { key: "content.choice.half", op: "half" },
    { key: "content.choice.compare", op: "compare" }
  ];

  var levels = [
    {
      id: "L0",
      order: 0,
      icon: "🪄",
      slides: [slide("L0", 1, "word-cards"), slide("L0", 2, "word-cards"), slide("L0", 3, "pattern")],
      exercises: [
        translate("L0", "e1", opChoices, "compare"),
        translate("L0", "e2", opChoices, "x"),
        translate("L0", "e3", opChoices, "half"),
        translate("L0", "e4", opChoices, "x"),
        translate("L0", "e5", opChoices, "+"),
        translate("L0", "e6", opChoices, "-"),
        match("L0", "e7", [
          { leftKey: "content.word.altogether", rightKey: "content.choice.plus" },
          { leftKey: "content.word.left", rightKey: "content.choice.minus" },
          { leftKey: "content.word.timesMore", rightKey: "content.choice.times" },
          { leftKey: "content.word.half", rightKey: "content.choice.half" }
        ]),
        { id: "e8", type: "pattern", promptKey: itemKey("L0", "e8", "prompt"), pattern: ["🦇", "🐈‍⬛"], positions: [28, 36, 100], answers: ["🐈‍⬛", "🐈‍⬛", "🐈‍⬛"], hints: hints("L0", "e8", 3), model: { type: "pattern", pattern: ["🦇", "🐈‍⬛", "🦇", "🐈‍⬛"] } }
      ]
    },
    {
      id: "L1",
      order: 1,
      icon: "🧩",
      slides: [slide("L1", 1, "bar"), slide("L1", 2, "bar"), slide("L1", 3, "bar")],
      exercises: [
        bar("L1", "e1", [{ id: "thermos", labelKey: "content.label.thermos" }, { id: "tea", labelKey: "content.label.tea", value: 588 }, { id: "whole", labelKey: "content.label.whole", value: 1000 }], "thermos"),
        bar("L1", "e2", [{ id: "nora", labelKey: "content.label.nora" }, { id: "dora", labelKey: "content.label.dora" }, { id: "lora", labelKey: "content.label.lora" }, { id: "whole", labelKey: "content.label.whole", value: 756 }], "nora"),
        bar("L1", "e3", [{ id: "known", labelKey: "content.label.knownPart", value: 263 }, { id: "missing", labelKey: "content.label.missingPart" }, { id: "whole", labelKey: "content.label.whole", value: 588 }], "missing"),
        numeric("L1", "e4", 325, "content.unit.spells", { type: "bar", bars: [{ labelKey: "content.label.whole", segments: [{ labelKey: "content.label.knownPart", value: 263 }, { labelKey: "content.label.missingPart", value: "?" }] }] }),
        numeric("L1", "e5", 412, "content.unit.grams", { type: "bar", bars: [{ labelKey: "content.label.whole", segments: [{ labelKey: "content.label.usedTea", value: 588 }, { labelKey: "content.label.leftMass", value: "?" }] }] }),
        numeric("L1", "e6", 1000, "content.unit.grams", { type: "bar", bars: [{ labelKey: "content.label.whole", segments: [{ labelKey: "content.label.thermos", value: 412 }, { labelKey: "content.label.tea", value: 588 }] }] })
      ]
    },
    {
      id: "L2",
      order: 2,
      icon: "⚖️",
      slides: [slide("L2", 1, "two-bar"), slide("L2", 2, "two-bar"), slide("L2", 3, "two-bar")],
      exercises: [
        bar("L2", "e1", [{ id: "small", labelKey: "content.label.shortBroom", value: 30 }, { id: "diff", labelKey: "content.label.difference", value: 8 }, { id: "long", labelKey: "content.label.longBroom" }], "long", { type: "two-bar", topLabelKey: "content.label.longBroom", bottomLabelKey: "content.label.shortBroom", differenceLabelKey: "content.label.difference", topValue: 38, bottomValue: 30 }),
        bar("L2", "e2", [{ id: "a", labelKey: "content.label.firstProduct" }, { id: "diff", labelKey: "content.label.difference", value: 30 }, { id: "b", labelKey: "content.label.secondProduct", value: 90 }], "a"),
        bar("L2", "e3", [{ id: "less", labelKey: "content.label.smallerNumber" }, { id: "diff", labelKey: "content.label.difference" }, { id: "more", labelKey: "content.label.biggerNumber", value: 160 }], "diff"),
        numeric("L2", "e4", 120, "content.unit.points", { type: "two-bar", topLabelKey: "content.label.secondProduct", bottomLabelKey: "content.label.firstProduct", differenceLabelKey: "content.label.difference", topValue: 150, bottomValue: 120 }),
        numeric("L2", "e5", 150, "content.unit.points", { type: "two-bar", topLabelKey: "content.label.secondProduct", bottomLabelKey: "content.label.firstProduct", differenceLabelKey: "content.label.difference", topValue: 150, bottomValue: 120 }),
        numeric("L2", "e6", 42, "content.unit.cm", { type: "two-bar", topLabelKey: "content.label.longBroom", bottomLabelKey: "content.label.shortBroom", differenceLabelKey: "content.label.difference", topValue: 42, bottomValue: 34 })
      ]
    },
    {
      id: "L3",
      order: 3,
      icon: "✖️",
      slides: [slide("L3", 1, "bar"), slide("L3", 2, "bar"), slide("L3", 3, "bar")],
      exercises: [
        match("L3", "e1", [{ leftKey: "content.word.twice", rightKey: "content.choice.times2" }, { leftKey: "content.word.threeTimes", rightKey: "content.choice.times3" }, { leftKey: "content.word.half", rightKey: "content.choice.divide2" }]),
        match("L3", "e2", [{ leftKey: "content.word.twoAndHalf", rightKey: "content.choice.times25" }, { leftKey: "content.word.each", rightKey: "content.choice.equalGroups" }, { leftKey: "content.word.factor", rightKey: "content.choice.multiplier" }]),
        numeric("L3", "e3", 252, "content.unit.spells", { type: "bar", bars: [{ labelKey: "content.label.nora", segments: [{ labelKey: "content.label.oneUnit", value: 126 }] }, { labelKey: "content.label.dora", segments: [{ labelKey: "content.label.oneUnit", value: 126 }, { labelKey: "content.label.oneUnit", value: 126 }] }] }),
        numeric("L3", "e4", 125, "content.unit.cm", { type: "bar", bars: [{ labelKey: "content.label.step", segments: [{ value: 50 }] }, { labelKey: "content.label.broom", segments: [{ value: 50 }, { value: 50 }, { labelKey: "content.label.half", value: 25 }] }] }),
        bar("L3", "e5", [{ id: "one", labelKey: "content.label.oneUnit", value: 126 }, { id: "two", labelKey: "content.label.twoUnits" }, { id: "three", labelKey: "content.label.threeUnits" }], "two"),
        bar("L3", "e6", [{ id: "half", labelKey: "content.label.half" }, { id: "whole", labelKey: "content.label.whole", value: 64 }, { id: "double", labelKey: "content.label.double" }], "half")
      ]
    },
    {
      id: "L4",
      order: 4,
      icon: "⏪",
      slides: [slide("L4", 1, "chain"), slide("L4", 2, "chain", "backward"), slide("L4", 3, "chain")],
      exercises: [
        order("L4", "e1", [{ id: "divide2", labelKey: "content.chain.divide2", forwardKey: "content.chain.times2", op: ":" }, { id: "minus3", labelKey: "content.chain.minus3", forwardKey: "content.chain.plus3", op: "-" }], ["divide2", "minus3"]),
        order("L4", "e2", [{ id: "minus5", labelKey: "content.chain.minus5", forwardKey: "content.chain.plus5", op: "-" }, { id: "divide2", labelKey: "content.chain.divide2", forwardKey: "content.chain.times2", op: ":" }], ["minus5", "divide2"]),
        numeric("L4", "e3", 8, "content.unit.number", { type: "chain", startLabelKey: "content.visual.startUnknown", endLabelKey: "content.visual.end21", mode: "backward", steps: [{ forwardKey: "content.chain.times2", inverseKey: "content.chain.divide2" }, { forwardKey: "content.chain.plus5", inverseKey: "content.chain.minus5" }] }),
        numeric("L4", "e4", 9, "content.unit.drops", { type: "chain", startLabelKey: "content.visual.startPotion", endLabelKey: "content.visual.end18", mode: "backward", steps: [{ forwardKey: "content.chain.minus20x4", inverseKey: "content.chain.plus80" }, { forwardKey: "content.chain.halveTwice", inverseKey: "content.chain.times4" }, { forwardKey: "content.chain.plus3x3", inverseKey: "content.chain.minus9" }] }),
        numeric("L4", "e5", 36, "content.unit.drops", { type: "chain", startLabelKey: "content.visual.startPotion", endLabelKey: "content.visual.end18", mode: "backward", steps: [{ forwardKey: "content.chain.halveTwice", inverseKey: "content.chain.times4" }, { forwardKey: "content.chain.plus3x3", inverseKey: "content.chain.minus9" }] }),
        numeric("L4", "e6", 116, "content.unit.drops", { type: "chain", startLabelKey: "content.visual.startPotion", endLabelKey: "content.visual.end18", mode: "backward", steps: [{ forwardKey: "content.chain.minus20x4", inverseKey: "content.chain.plus80" }, { forwardKey: "content.chain.halveTwice", inverseKey: "content.chain.times4" }, { forwardKey: "content.chain.plus3x3", inverseKey: "content.chain.minus9" }] })
      ]
    },
    {
      id: "L5",
      order: 5,
      icon: "🔗",
      slides: [slide("L5", 1, "bar"), slide("L5", 2, "bar"), slide("L5", 3, "bar")],
      exercises: [
        bar("L5", "e1", [{ id: "nora", labelKey: "content.label.nora", value: 1 }, { id: "dora", labelKey: "content.label.dora", value: 2 }, { id: "lora", labelKey: "content.label.lora", value: 3 }, { id: "whole", labelKey: "content.label.whole", value: 756 }], "whole"),
        bar("L5", "e2", [{ id: "unit", labelKey: "content.label.oneUnit" }, { id: "six", labelKey: "content.label.sixUnits", value: 756 }], "unit"),
        numeric("L5", "e3", 126, "content.unit.spells", { type: "bar", bars: [{ labelKey: "content.label.sixUnits", segments: [{ value: 126 }, { value: 126 }, { value: 126 }, { value: 126 }, { value: 126 }, { value: 126 }] }] }),
        numeric("L5", "e4", 252, "content.unit.spells", { type: "bar", bars: [{ labelKey: "content.label.dora", segments: [{ value: 126 }, { value: 126 }] }, { labelKey: "content.label.lora", segments: [{ value: 126 }, { value: 126 }, { value: 126 }] }] }),
        numeric("L5", "e5", 1325, "content.unit.years", { type: "bar", bars: [{ labelKey: "content.label.twoSums", segments: [{ labelKey: "content.label.y1y2", value: 588 }, { labelKey: "content.label.y2y3", value: 737 }] }] }),
        numeric("L5", "e6", 325, "content.unit.years", { type: "bar", bars: [{ labelKey: "content.label.countedTwice", segments: [{ labelKey: "content.label.allThree", value: 1000 }, { labelKey: "content.label.extraY2", value: "?" }] }] })
      ]
    },
    {
      id: "L6",
      order: 6,
      icon: "🧹",
      slides: [slide("L6", 1, "rate-line"), slide("L6", 2, "rate-line"), slide("L6", 3, "rate-line")],
      exercises: [
        numeric("L6", "e1", 25, "content.unit.km", { type: "rate-line", titleKey: "content.visual.rateTitle", steps: [{ key: "content.L6.e1.hint1" }] }),
        numeric("L6", "e2", 180, "content.unit.km", { type: "rate-line", titleKey: "content.visual.rateTitle", steps: [{ key: "content.L6.e2.hint1" }] }),
        numeric("L6", "e3", 35, "content.unit.km", { type: "rate-line", titleKey: "content.visual.rateTitle", steps: [{ key: "content.L6.e3.hint1" }] }),
        numeric("L6", "e4", 240, "content.unit.km", { type: "rate-line", titleKey: "content.visual.rateTitle", steps: [{ key: "content.visual.rateHalf" }, { key: "content.visual.rateTwo" }, { key: "content.visual.rateQuarter" }] }),
        numeric("L6", "e5", 48, "content.unit.kmPerDay", { type: "rate-line", titleKey: "content.visual.rateReverseTitle", steps: [{ key: "content.L6.e5.hint1" }] }),
        numeric("L6", "e6", 6, "content.unit.kmPerHour", { type: "rate-line", titleKey: "content.visual.rateReverseTitle", steps: [{ key: "content.L6.e6.hint1" }] })
      ]
    },
    {
      id: "L7",
      order: 7,
      icon: "🏛️",
      slides: [slide("L7", 1, "group-table"), slide("L7", 2, "group-table"), slide("L7", 3, "bar")],
      exercises: [
        numeric("L7", "e1", 5, "content.unit.heads", { type: "group-table", rows: [{ labelKey: "content.visual.group", valueKey: "content.visual.groupValue" }, { labelKey: "content.visual.heads", valueKey: "content.visual.headsValue" }] }),
        numeric("L7", "e2", 16, "content.unit.legs", { type: "group-table", rows: [{ labelKey: "content.visual.group", valueKey: "content.visual.groupValue" }, { labelKey: "content.visual.legs", valueKey: "content.visual.legsValue" }] }),
        numeric("L7", "e3", 12, "content.unit.groups", { type: "group-table", rows: [{ labelKey: "content.visual.heads", valueKey: "content.visual.headsValue" }, { labelKey: "content.label.groups", valueKey: "content.L7.e3.hint1" }] }),
        numeric("L7", "e4", "24,36", "content.unit.animals", { type: "group-table", rows: [{ labelKey: "content.label.ravens", valueKey: "content.L7.e4.hint1" }, { labelKey: "content.label.cats", valueKey: "content.L7.e4.hint2" }] }),
        numeric("L7", "e5", 370, "content.unit.grams", { type: "bar", bars: [{ labelKey: "content.label.tea", segments: [{ labelKey: "content.label.half", value: 185 }, { labelKey: "content.label.half", value: "?" }] }] }),
        numeric("L7", "e6", 630, "content.unit.grams", { type: "bar", bars: [{ labelKey: "content.label.whole", segments: [{ labelKey: "content.label.thermos", value: "?" }, { labelKey: "content.label.tea", value: 370 }] }] })
      ]
    }
  ];

  levels.forEach(level);
}());
