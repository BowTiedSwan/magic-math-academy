(function () {
  "use strict";

  var existing = window.MMA || {};
  var levelRegistry = {};
  var gameRegistry = {};
  var routeHandlers = {};
  var currentResult = null;
  var audioContext = null;
  var audioAllowed = false;
  var uidCounts = {};

  var validRoutes = {
    intro: true,
    map: true,
    parent: true,
    "level/L0": true,
    "level/L1": true,
    "level/L2": true,
    "level/L3": true,
    "level/L4": true,
    "level/L5": true,
    "level/L6": true,
    "level/L7": true,
    "game/potion": true,
    "game/flight": true,
    "game/cave": true,
    "game/boss": true
  };

  function q(sel, root) {
    return (root || document).querySelector(sel);
  }

  function qa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function appendChild(parent, child) {
    if (child === null || child === undefined) {
      return;
    }
    if (Array.isArray(child)) {
      child.forEach(function (item) {
        appendChild(parent, item);
      });
      return;
    }
    if (typeof child === "string" || typeof child === "number") {
      parent.appendChild(document.createTextNode(String(child)));
      return;
    }
    parent.appendChild(child);
  }

  function el(tag, options) {
    var node = document.createElement(tag);
    var config = options || {};
    if (config.className) {
      node.className = config.className;
    }
    if (config.text !== undefined) {
      node.textContent = String(config.text);
    }
    if (config.html !== undefined) {
      node.innerHTML = String(config.html);
    }
    if (config.attrs) {
      Object.keys(config.attrs).forEach(function (name) {
        var value = config.attrs[name];
        if (value === false || value === null || value === undefined) {
          return;
        }
        node.setAttribute(name, value === true ? "" : String(value));
      });
    }
    if (config.dataset) {
      Object.keys(config.dataset).forEach(function (name) {
        node.dataset[name] = String(config.dataset[name]);
      });
    }
    if (config.children) {
      appendChild(node, config.children);
    }
    return node;
  }

  function clear(node) {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function on(node, event, handler) {
    node.addEventListener(event, handler);
    return function () {
      node.removeEventListener(event, handler);
    };
  }

  function uid(prefix) {
    var base = prefix || "mma";
    uidCounts[base] = (uidCounts[base] || 0) + 1;
    return base + "-" + uidCounts[base] + "-" + Math.random().toString(36).slice(2, 8);
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, Number(v) || 0));
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function formatNumber(n) {
    return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function animate(node, name) {
    if (!node || !name) {
      return;
    }
    var className = "anim-" + name;
    node.classList.remove(className);
    void node.offsetWidth;
    node.classList.add(className);
  }

  function parseRoute(route) {
    var clean = route || "";
    var parts = clean.split("/");
    if (parts[0] === "level") {
      return { levelId: parts[1] || "" };
    }
    if (parts[0] === "game") {
      return { gameId: parts[1] || "" };
    }
    return {};
  }

  function getRoute() {
    var route = (window.location.hash || "").replace(/^#/, "");
    if (!route) {
      return "intro";
    }
    return validRoutes[route] ? route : "map";
  }

  function ensureAudio() {
    if (!audioAllowed) {
      return null;
    }
    if (audioContext) {
      return audioContext;
    }
    var AudioCtor = window.AudioContext || window["webkitAudioContext"];
    if (!AudioCtor) {
      return null;
    }
    try {
      audioContext = new AudioCtor();
      return audioContext;
    } catch (error) {
      return null;
    }
  }

  function unlockAudio() {
    audioAllowed = true;
    ensureAudio();
  }

  function play(soundName) {
    var soundMap = {
      click: [420, 0.045],
      correct: [660, 0.08],
      wrong: [180, 0.09],
      star: [820, 0.07],
      unlock: [540, 0.11]
    };
    var sound = soundMap[soundName] || soundMap.click;
    var ctx = ensureAudio();
    if (!ctx) {
      return;
    }
    try {
      var oscillator = ctx.createOscillator();
      var gain = ctx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = sound[0];
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + sound[1]);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + sound[1] + 0.02);
    } catch (error) {
      return;
    }
  }

  function contextFor(root, route) {
    return {
      root: root,
      route: route,
      params: parseRoute(route),
      lang: existing.getLanguage ? existing.getLanguage() : "en",
      state: existing.state,
      t: existing.t || function (key) { return key; },
      navigate: navigate,
      rerender: renderRoute,
      play: play,
      animate: animate
    };
  }

  function renderComingAlive(root, route) {
    var t = existing.t || function (key) { return key; };
    root.appendChild(el("section", {
      className: "screen",
      children: [el("div", {
        className: "card coming-alive",
        children: [
          el("p", { className: "kicker", text: t("core.comingAliveKicker") }),
          el("h1", { text: t("core.comingAliveTitle") }),
          el("p", { className: "subtitle", text: t("core.comingAliveText", { route: route }) }),
          el("button", { className: "magic-button", text: t("core.backToMap"), attrs: { type: "button", "data-route": "map" } })
        ]
      })]
    }));
  }

  function renderRoute() {
    var root = q("#app");
    if (!root) {
      return;
    }
    if (existing.t) {
      document.title = existing.t("core.appTitle");
    }
    if (currentResult && typeof currentResult.cleanup === "function") {
      currentResult.cleanup();
    }
    currentResult = null;
    clear(root);
    var route = getRoute();
    var handler = routeHandlers[route];
    if (typeof handler !== "function") {
      renderComingAlive(root, route);
      return;
    }
    var result = handler(contextFor(root, route));
    currentResult = result || null;
  }

  function navigate(route) {
    var target = validRoutes[route] ? route : "map";
    if (getRoute() === target && window.location.hash === "#" + target) {
      renderRoute();
      return;
    }
    window.location.hash = target;
  }

  function registerRoute(route, render) {
    if (!route || typeof render !== "function") {
      return;
    }
    validRoutes[route] = true;
    routeHandlers[route] = render;
  }

  function registerLevel(level) {
    if (!level || !level.id) {
      return;
    }
    levelRegistry[level.id] = level;
    validRoutes["level/" + level.id] = true;
    if (typeof level.render === "function") {
      routeHandlers["level/" + level.id] = level.render;
    }
  }

  function registerGame(game) {
    if (!game || !game.id) {
      return;
    }
    gameRegistry[game.id] = game;
    if (game.route) {
      validRoutes[game.route] = true;
      if (typeof game.render === "function") {
        routeHandlers[game.route] = game.render;
      }
    }
  }

  function getLevel(id) {
    return levelRegistry[id] || null;
  }

  function getGame(id) {
    return gameRegistry[id] || null;
  }

  function getLevels() {
    return Object.keys(levelRegistry).map(function (id) {
      return levelRegistry[id];
    }).sort(function (a, b) {
      return (a.order || 0) - (b.order || 0);
    });
  }

  function getGames() {
    return Object.keys(gameRegistry).map(function (id) {
      return gameRegistry[id];
    });
  }

  var booted = false;
  function boot() {
    if (booted) {
      return;
    }
    booted = true;
    document.addEventListener("pointerdown", unlockAudio, { once: true });
    document.addEventListener("keydown", unlockAudio, { once: true });
    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-route]");
      if (!trigger) {
        return;
      }
      play("click");
      navigate(trigger.dataset.route);
    });
    window.addEventListener("hashchange", renderRoute);
    if (existing.onLanguageChange) {
      existing.onLanguageChange(renderRoute);
    }
    renderRoute();
  }

  existing.version = "1.0.0";
  existing.q = q;
  existing.qa = qa;
  existing.el = el;
  existing.clear = clear;
  existing.on = on;
  existing.uid = uid;
  existing.clamp = clamp;
  existing.shuffle = shuffle;
  existing.formatNumber = formatNumber;
  existing.animate = animate;
  existing.registerRoute = registerRoute;
  existing.registerLevel = registerLevel;
  existing.registerGame = registerGame;
  existing.getLevel = getLevel;
  existing.getGame = getGame;
  existing.getLevels = getLevels;
  existing.getGames = getGames;
  existing.navigate = navigate;
  existing.getRoute = getRoute;
  existing.renderRoute = renderRoute;
  existing.boot = boot;

  window.MMA = existing;
}());
