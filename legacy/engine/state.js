(function () {
  "use strict";

  var MMA = window.MMA || {};
  var legacyProgressKey = "mma.progress.v1";
  var usersKey = "mma.users.v1";
  var storageFailed = false;
  var memoryState = null;
  var memoryStates = {};
  var userRecord = { users: [], activeId: null };
  var userListeners = [];
  var trackerStarted = false;
  var trackerTimer = null;
  var pendingSeconds = 0;
  var pendingUserId = null;
  var visibleStartedAt = null;

  function blankLevel() {
    return { stars: 0, completed: false, attempts: 0, correctFirstTry: 0, total: 0 };
  }

  function defaultVocab() {
    return { cards: {}, dailyLog: {}, settings: { notify: false, notifyHour: 18, lastNotified: "" } };
  }

  function progressKey(userId) {
    return legacyProgressKey + "." + userId;
  }

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function createState() {
    var levels = {};
    for (var i = 0; i < 8; i += 1) {
      levels["L" + i] = blankLevel();
    }
    return {
      version: "1.0.0",
      lang: MMA.getLanguage ? MMA.getLanguage() : "en",
      levels: levels,
      games: {},
      boss: { badges: {}, completed: false, bestStars: 0 },
      parent: { sessions: [], timeByDay: {} },
      vocab: defaultVocab()
    };
  }

  function normalize(raw) {
    var fresh = createState();
    var data = raw && typeof raw === "object" ? raw : {};
    fresh.version = data.version || fresh.version;
    fresh.lang = data.lang === "bg" ? "bg" : data.lang === "en" ? "en" : fresh.lang;
    for (var i = 0; i < 8; i += 1) {
      var id = "L" + i;
      var level = data.levels && data.levels[id] ? data.levels[id] : {};
      fresh.levels[id] = {
        stars: MMA.clamp ? MMA.clamp(level.stars, 0, 3) : Math.min(3, Math.max(0, level.stars || 0)),
        completed: !!level.completed,
        attempts: Math.max(0, Number(level.attempts) || 0),
        correctFirstTry: Math.max(0, Number(level.correctFirstTry) || 0),
        total: Math.max(0, Number(level.total) || 0)
      };
    }
    function clampStar(v) {
      return MMA.clamp ? MMA.clamp(v, 0, 3) : Math.min(3, Math.max(0, Number(v) || 0));
    }
    fresh.games = {};
    var rawGames = data.games && typeof data.games === "object" ? data.games : {};
    Object.keys(rawGames).forEach(function (id) {
      var game = rawGames[id];
      if (!game || typeof game !== "object") {
        return;
      }
      fresh.games[id] = {
        bestStars: clampStar(game.bestStars),
        completed: !!game.completed,
        plays: Math.max(0, Number(game.plays) || 0)
      };
    });
    var rawBoss = data.boss && typeof data.boss === "object" ? data.boss : {};
    fresh.boss = { badges: {}, completed: !!rawBoss.completed, bestStars: clampStar(rawBoss.bestStars) };
    var rawBadges = rawBoss.badges && typeof rawBoss.badges === "object" ? rawBoss.badges : {};
    Object.keys(rawBadges).forEach(function (id) {
      var badge = rawBadges[id];
      if (!badge || typeof badge !== "object") {
        return;
      }
      fresh.boss.badges[id] = {
        correctFirstTry: !!badge.correctFirstTry,
        hintsUsed: Math.max(0, Number(badge.hintsUsed) || 0),
        attempts: Math.max(1, Number(badge.attempts) || 1),
        date: typeof badge.date === "string" ? badge.date : ""
      };
    });
    var rawParent = data.parent && typeof data.parent === "object" ? data.parent : {};
    fresh.parent.sessions = Array.isArray(rawParent.sessions) ? rawParent.sessions.slice(-40) : [];
    fresh.parent.timeByDay = {};
    if (rawParent.timeByDay && typeof rawParent.timeByDay === "object") {
      Object.keys(rawParent.timeByDay).forEach(function (day) {
        fresh.parent.timeByDay[day] = Math.max(0, Math.floor(Number(rawParent.timeByDay[day]) || 0));
      });
    }
    fresh.vocab = data.vocab && typeof data.vocab === "object" ? data.vocab : defaultVocab();
    return fresh;
  }

  function cleanUser(raw) {
    if (!raw || typeof raw !== "object") {
      return null;
    }
    var id = typeof raw.id === "string" ? raw.id : "";
    var name = typeof raw.name === "string" ? raw.name.trim().slice(0, 20) : "";
    var avatar = Math.max(1, Math.min(10, Math.floor(Number(raw.avatar) || 1)));
    var createdAt = typeof raw.createdAt === "string" ? raw.createdAt : new Date().toISOString();
    if (!id || !name) {
      return null;
    }
    return { id: id, name: name, avatar: avatar, createdAt: createdAt };
  }

  function loadUsers() {
    try {
      var stored = window.localStorage.getItem(usersKey);
      var parsed = stored ? JSON.parse(stored) : null;
      var users = parsed && Array.isArray(parsed.users) ? parsed.users.map(cleanUser).filter(Boolean) : [];
      var activeId = parsed && typeof parsed.activeId === "string" ? parsed.activeId : null;
      if (!users.some(function (user) { return user.id === activeId; })) {
        activeId = null;
      }
      userRecord = { users: users, activeId: activeId };
    } catch (error) {
      storageFailed = true;
      userRecord = userRecord || { users: [], activeId: null };
    }
    return userRecord;
  }

  function saveUsers() {
    try {
      window.localStorage.setItem(usersKey, JSON.stringify(userRecord));
    } catch (error) {
      storageFailed = true;
    }
  }

  function fireUsersChanged() {
    userListeners.slice().forEach(function (handler) {
      handler(listUsers(), activeId());
    });
  }

  function readStoredState(userId) {
    if (!userId) {
      return normalize(null);
    }
    try {
      var stored = window.localStorage.getItem(progressKey(userId));
      return normalize(stored ? JSON.parse(stored) : null);
    } catch (error) {
      storageFailed = true;
      return normalize(memoryStates[userId]);
    }
  }

  function writeStoredState(userId, state) {
    var nextState = normalize(state);
    memoryStates[userId] = nextState;
    try {
      window.localStorage.setItem(progressKey(userId), JSON.stringify(nextState));
    } catch (error) {
      storageFailed = true;
    }
    return nextState;
  }

  function load() {
    var userId = activeId();
    if (!userId) {
      memoryState = null;
      return normalize(null);
    }
    memoryState = readStoredState(userId);
    return memoryState;
  }

  function save(nextState) {
    var userId = activeId();
    if (!userId) {
      return normalize(null);
    }
    memoryState = writeStoredState(userId, nextState || memoryState);
    return memoryState;
  }

  function getState() {
    if (!activeId()) {
      return normalize(null);
    }
    if (!memoryState) {
      load();
    }
    return memoryState;
  }

  function reset() {
    var userId = activeId();
    if (!userId) {
      return normalize(null);
    }
    memoryState = createState();
    memoryStates[userId] = memoryState;
    try {
      window.localStorage.removeItem(progressKey(userId));
      window.localStorage.setItem(progressKey(userId), JSON.stringify(memoryState));
    } catch (error) {
      storageFailed = true;
    }
    return memoryState;
  }

  function getLevel(id) {
    if (!activeId()) {
      return blankLevel();
    }
    var state = getState();
    if (!state.levels[id]) {
      state.levels[id] = blankLevel();
    }
    return state.levels[id];
  }

  function appendSession(route, result) {
    var state = getState();
    state.parent.sessions.push({
      date: new Date().toISOString(),
      route: route,
      result: result
    });
    state.parent.sessions = state.parent.sessions.slice(-40);
  }

  function completeLevel(id, summary) {
    if (!activeId()) {
      return 0;
    }
    var details = summary || {};
    var state = getState();
    var level = getLevel(id);
    var total = Math.max(0, Number(details.total) || 0);
    var correctFirstTry = Math.max(0, Number(details.correctFirstTry) || 0);
    var attempts = Math.max(1, Number(details.attempts) || total || 1);
    var wrong = Math.max(0, attempts - correctFirstTry);
    var stars = total > 0 && correctFirstTry >= total ? 3 : wrong <= 2 ? 2 : 1;
    level.completed = true;
    level.stars = Math.max(level.stars || 0, stars);
    level.attempts += attempts;
    level.correctFirstTry += correctFirstTry;
    level.total += total;
    appendSession("level/" + id, "stars:" + stars);
    save(state);
    return stars;
  }

  function completeGame(id, summary) {
    if (!activeId()) {
      return { bestStars: 0, completed: false, plays: 0 };
    }
    var details = summary || {};
    var state = getState();
    if (!state.games[id]) {
      state.games[id] = { bestStars: 0, completed: false, plays: 0 };
    }
    state.games[id].bestStars = Math.max(state.games[id].bestStars || 0, MMA.clamp ? MMA.clamp(details.stars, 0, 3) : Math.min(3, Math.max(0, details.stars || 0)));
    state.games[id].completed = !!details.completed || state.games[id].completed;
    state.games[id].plays += 1;
    appendSession("game/" + id, "stars:" + state.games[id].bestStars);
    save(state);
    return state.games[id];
  }

  function completeBossProblem(problemId, details) {
    if (!activeId()) {
      return { correctFirstTry: false, hintsUsed: 0, attempts: 1, date: "" };
    }
    var state = getState();
    var summary = details || {};
    state.boss.badges[problemId] = {
      correctFirstTry: !!summary.correctFirstTry,
      hintsUsed: Math.max(0, Number(summary.hintsUsed) || 0),
      attempts: Math.max(1, Number(summary.attempts) || 1),
      date: new Date().toISOString()
    };
    var badgeCount = Object.keys(state.boss.badges).length;
    state.boss.bestStars = Math.max(state.boss.bestStars || 0, badgeCount >= 10 ? 3 : badgeCount >= 6 ? 2 : badgeCount >= 3 ? 1 : 0);
    state.boss.completed = badgeCount >= 10;
    appendSession("game/boss", "badge:" + problemId);
    save(state);
    return state.boss.badges[problemId];
  }

  function completedLevelsFromState(state) {
    return Object.keys(state.levels).filter(function (id) {
      return state.levels[id] && state.levels[id].completed;
    }).length;
  }

  function completedLevels() {
    return completedLevelsFromState(getState());
  }

  function isUnlocked(id) {
    if (!activeId()) {
      return false;
    }
    if (id === "boss" || id === "game/boss") {
      return completedLevels() >= 5;
    }
    if (id === "L0") {
      return true;
    }
    var match = /^L([1-7])$/.exec(id);
    if (!match) {
      return false;
    }
    return !!getLevel("L" + (Number(match[1]) - 1)).completed;
  }

  function masteryFromState(state) {
    var levels = MMA.getLevels ? MMA.getLevels() : [];
    var fallback = [];
    for (var i = 0; i < 8; i += 1) {
      fallback.push({ id: "L" + i, order: i, titleKey: "core.levelL" + i + "Title" });
    }
    var source = levels.length ? levels : fallback;
    return source.map(function (level) {
      var progress = state.levels[level.id] || blankLevel();
      return {
        levelId: level.id,
        title: MMA.t ? MMA.t(level.titleKey || "core.levelTitleFallback", { number: String((level.order || 0) + 1) }) : level.id,
        stars: progress.stars || 0,
        completed: !!progress.completed,
        needsPractice: !!progress.completed && (progress.stars || 0) < 2
      };
    });
  }

  function getMastery() {
    return masteryFromState(getState());
  }

  function totalStarsFromState(state) {
    return Object.keys(state.levels).reduce(function (sum, id) {
      return sum + (state.levels[id].stars || 0);
    }, 0);
  }

  function exportParentSummary() {
    var state = getState();
    return {
      generatedAt: new Date().toISOString(),
      lang: state.lang,
      mastery: getMastery(),
      sessions: state.parent.sessions.slice(),
      totalStars: totalStarsFromState(state),
      completedLevels: completedLevels(),
      timeByDay: state.parent.timeByDay || {},
      storageWarning: storageFailed
    };
  }

  function setLanguage(lang) {
    if (!activeId()) {
      return;
    }
    var state = getState();
    state.lang = lang === "bg" ? "bg" : "en";
    save(state);
  }

  function listUsers() {
    return userRecord.users.map(function (user) {
      return { id: user.id, name: user.name, avatar: user.avatar, createdAt: user.createdAt };
    });
  }

  function activeId() {
    return userRecord.activeId || null;
  }

  function findUser(id) {
    return userRecord.users.filter(function (user) { return user.id === id; })[0] || null;
  }

  function hasLegacyProgress() {
    try {
      return !!window.localStorage.getItem(legacyProgressKey);
    } catch (error) {
      storageFailed = true;
      return false;
    }
  }

  function legacyExists() {
    return userRecord.users.length === 0 && hasLegacyProgress();
  }

  function moveLegacyProgressTo(userId) {
    try {
      var legacy = window.localStorage.getItem(legacyProgressKey);
      if (!legacy) {
        return;
      }
      window.localStorage.setItem(progressKey(userId), legacy);
      window.localStorage.removeItem(legacyProgressKey);
      memoryStates[userId] = normalize(JSON.parse(legacy));
    } catch (error) {
      storageFailed = true;
    }
  }

  function flushSession(targetUserId) {
    var userId = targetUserId || pendingUserId || activeId();
    var seconds = Math.floor(pendingSeconds);
    if (!userId || seconds <= 0) {
      pendingSeconds = 0;
      pendingUserId = activeId();
      return;
    }
    var state = readStoredState(userId);
    state.parent.timeByDay[todayKey()] = (state.parent.timeByDay[todayKey()] || 0) + seconds;
    writeStoredState(userId, state);
    if (userId === activeId()) {
      memoryState = state;
    }
    pendingSeconds = 0;
    pendingUserId = activeId();
  }

  function resetVisibleClock() {
    visibleStartedAt = document.visibilityState === "visible" && activeId() ? Date.now() : null;
    pendingUserId = activeId();
  }

  function addVisibleElapsed() {
    if (!activeId() || document.visibilityState !== "visible") {
      visibleStartedAt = null;
      return;
    }
    if (!visibleStartedAt) {
      resetVisibleClock();
      return;
    }
    pendingSeconds += Math.max(0, Math.floor((Date.now() - visibleStartedAt) / 1000));
    visibleStartedAt = Date.now();
    if (pendingSeconds >= 60) {
      flushSession(pendingUserId || activeId());
    }
  }

  function trackSession() {
    if (trackerStarted) {
      return;
    }
    trackerStarted = true;
    resetVisibleClock();
    trackerTimer = window.setInterval(addVisibleElapsed, 15000);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") {
        addVisibleElapsed();
        flushSession(pendingUserId || activeId());
        visibleStartedAt = null;
      } else {
        resetVisibleClock();
      }
    });
    window.addEventListener("pagehide", function () {
      addVisibleElapsed();
      flushSession(pendingUserId || activeId());
      if (trackerTimer) {
        window.clearInterval(trackerTimer);
        trackerTimer = null;
      }
    });
  }

  function create(name, avatarId) {
    var cleanName = String(name || "").trim().slice(0, 20);
    if (!cleanName) {
      throw new Error("Student name is required");
    }
    var wasFirstUser = userRecord.users.length === 0;
    addVisibleElapsed();
    flushSession(activeId());
    var baseId = "u" + Date.now().toString(36);
    var id = baseId;
    var suffix = 1;
    while (findUser(id)) {
      suffix += 1;
      id = baseId + suffix;
    }
    var user = {
      id: id,
      name: cleanName,
      avatar: Math.max(1, Math.min(10, Math.floor(Number(avatarId) || 1))),
      createdAt: new Date().toISOString()
    };
    userRecord.users.push(user);
    userRecord.activeId = user.id;
    saveUsers();
    if (wasFirstUser && hasLegacyProgress()) {
      moveLegacyProgressTo(user.id);
    }
    memoryState = readStoredState(user.id);
    resetVisibleClock();
    fireUsersChanged();
    return { id: user.id, name: user.name, avatar: user.avatar, createdAt: user.createdAt };
  }

  function setActive(id) {
    if (!findUser(id)) {
      return;
    }
    addVisibleElapsed();
    flushSession(activeId());
    userRecord.activeId = id;
    memoryState = null;
    saveUsers();
    load();
    resetVisibleClock();
    fireUsersChanged();
  }

  function remove(id) {
    var existing = findUser(id);
    if (!existing) {
      return;
    }
    if (userRecord.activeId === id) {
      addVisibleElapsed();
      flushSession(id);
    }
    userRecord.users = userRecord.users.filter(function (user) { return user.id !== id; });
    if (userRecord.activeId === id) {
      userRecord.activeId = null;
      memoryState = null;
    }
    delete memoryStates[id];
    try {
      window.localStorage.removeItem(progressKey(id));
    } catch (error) {
      storageFailed = true;
    }
    saveUsers();
    resetVisibleClock();
    fireUsersChanged();
  }

  function rename(id, name) {
    var user = findUser(id);
    var cleanName = String(name || "").trim().slice(0, 20);
    if (!user || !cleanName) {
      return;
    }
    user.name = cleanName;
    saveUsers();
    fireUsersChanged();
  }

  function onUsersChange(handler) {
    userListeners.push(handler);
    return function () {
      userListeners = userListeners.filter(function (item) {
        return item !== handler;
      });
    };
  }

  function snapshotFor(userId) {
    var user = findUser(userId);
    if (!user) {
      return { name: "", avatar: 1, mastery: masteryFromState(normalize(null)), totalStars: 0, timeByDay: {}, vocabRaw: null };
    }
    var state = readStoredState(userId);
    return {
      name: user.name,
      avatar: user.avatar,
      mastery: masteryFromState(state),
      totalStars: totalStarsFromState(state),
      timeByDay: state.parent.timeByDay || {},
      vocabRaw: state.vocab && typeof state.vocab === "object" ? state.vocab : null
    };
  }

  loadUsers();

  MMA.users = {
    list: listUsers,
    activeId: activeId,
    create: create,
    setActive: setActive,
    remove: remove,
    rename: rename,
    legacyExists: legacyExists,
    onUsersChange: onUsersChange
  };

  MMA.state = {
    load: load,
    save: save,
    reset: reset,
    get: getState,
    getLevel: getLevel,
    completeLevel: completeLevel,
    completeGame: completeGame,
    completeBossProblem: completeBossProblem,
    getMastery: getMastery,
    exportParentSummary: exportParentSummary,
    isUnlocked: isUnlocked,
    setLanguage: setLanguage,
    trackSession: trackSession,
    snapshotFor: snapshotFor,
    hasStorageWarning: function () { return storageFailed; }
  };

  load();
  window.MMA = MMA;
}());
