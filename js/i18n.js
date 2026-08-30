(function () {
  "use strict";

  var MMA = window.MMA || {};
  var dictionaries = { en: {}, bg: {} };
  var listeners = [];
  var warnedMissing = {};
  var language = "en";
  var languageKey = "mma.language.v1";

  function safeReadLanguage() {
    try {
      var stored = window.localStorage.getItem(languageKey);
      if (stored === "en" || stored === "bg") {
        return stored;
      }
    } catch (error) {
      return "en";
    }
    return "en";
  }

  function safeWriteLanguage(lang) {
    try {
      window.localStorage.setItem(languageKey, lang);
    } catch (error) {
      return;
    }
  }

  function registerMessages(lang, namespace, messages) {
    if (!dictionaries[lang]) {
      dictionaries[lang] = {};
    }
    if (!dictionaries[lang][namespace]) {
      dictionaries[lang][namespace] = {};
    }
    Object.keys(messages || {}).forEach(function (key) {
      dictionaries[lang][namespace][key] = messages[key];
    });
  }

  function lookup(lang, key) {
    var parts = key.split(".");
    var namespace = parts.shift();
    var messageKey = parts.join(".");
    return dictionaries[lang] && dictionaries[lang][namespace] ? dictionaries[lang][namespace][messageKey] : undefined;
  }

  function interpolate(template, vars) {
    return String(template).replace(/\{([^}]+)\}/g, function (_, name) {
      return vars && vars[name] !== undefined ? String(vars[name]) : "";
    });
  }

  function t(key, vars) {
    var value = lookup(language, key);
    if (value === undefined) {
      value = lookup("en", key);
    }
    if (value === undefined) {
      if (!warnedMissing[key]) {
        warnedMissing[key] = true;
        if (window.console && typeof window.console.warn === "function") {
          window.console.warn("[missing:" + key + "]");
        }
      }
      return "[missing:" + key + "]";
    }
    return interpolate(value, vars || {});
  }

  function getLanguage() {
    return language;
  }

  function setLanguage(lang) {
    var next = lang === "bg" ? "bg" : "en";
    if (next === language) {
      return;
    }
    language = next;
    safeWriteLanguage(language);
    if (MMA.state && typeof MMA.state.setLanguage === "function") {
      MMA.state.setLanguage(language);
    }
    listeners.slice().forEach(function (handler) {
      handler(language);
    });
  }

  function toggleLanguage() {
    setLanguage(language === "en" ? "bg" : "en");
  }

  function onLanguageChange(handler) {
    listeners.push(handler);
    return function () {
      listeners = listeners.filter(function (item) {
        return item !== handler;
      });
    };
  }

  registerMessages("en", "core", {
    appTitle: "Magic Math Academy",
    appSubtitle: "A cozy little-witch adventure for brave math magic.",
    introKicker: "Magical Mathematics",
    introStart: "Start the lesson path",
    mapTitle: "Knowledge Map",
    mapSubtitle: "Help Nora, Dora, and Lora light every math star.",
    backToMap: "Back to the map",
    starsLabel: "Stars",
    completionLabel: "Completion",
    bossTower: "Boss Tower",
    bossSubtitle: "Opens after 5 completed lessons.",
    practiceGames: "Practice magic",
    parentPanel: "Parent Panel",
    parentPanelTitle: "Parent Panel",
    mastery: "Mastery",
    needsPractice: "Needs practice",
    ready: "Ready",
    reset: "Start over",
    resetConfirm: "Press again to erase progress",
    cancel: "Cancel",
    languageEnglish: "English",
    languageBulgarian: "Български",
    toggleLanguage: "BG / EN",
    greatJob: "Great job!",
    bravo: "Bravo!",
    tryAgain: "Try again — you've got this!",
    comingAliveKicker: "Coming alive",
    comingAliveTitle: "This spell is almost ready",
    comingAliveText: "The route {route} is waiting for the next academy wave.",
    locked: "Locked",
    unlocked: "Unlocked",
    complete: "Complete",
    totalStars: "Total stars {stars}/24",
    percentDone: "{percent}% done",
    sessionHistory: "Session history",
    noSessions: "No sessions yet.",
    noMastery: "No lessons registered yet. The placeholder path is ready.",
    storageWarning: "Progress is being kept only for this visit because this browser blocked storage.",
    accountsTitle: "Who is playing?",
    chooseStudent: "Choose your character",
    newStudent: "New student",
    namePlaceholder: "Type a name...",
    pickAvatar: "Pick an avatar",
    startPlaying: "Start playing",
    switchStudent: "Switch student",
    noStudents: "No students yet - create the first one!",
    legacyNote: "Saved progress found - it will move into the first profile.",
    sessionTime: "Practice time",
    minutesShort: "min",
    perStudent: "By student",
    wordsLearned: "Words learned",
    wordsLearning: "Still learning",
    wordsDifficult: "Tricky words",
    vocabButtonTitle: "Word practice",
    routeLabel: "Route",
    resultLabel: "Result",
    levelTitleFallback: "Lesson {number}",
    levelSubtitleFallback: "A little spell for number sense",
    levelConceptFallback: "Magic math step",
    levelL0Title: "First Sparks",
    levelL0Subtitle: "Meet the academy numbers",
    levelL0Concept: "Counting and place value",
    levelL1Title: "Moon Sums",
    levelL1Subtitle: "Add with warm light",
    levelL1Concept: "Addition",
    levelL2Title: "Starry Takeaways",
    levelL2Subtitle: "Subtract without fear",
    levelL2Concept: "Subtraction",
    levelL3Title: "Potion Pairs",
    levelL3Subtitle: "Find friendly facts",
    levelL3Concept: "Fact families",
    levelL4Title: "Broom Jumps",
    levelL4Subtitle: "Skip-count through clouds",
    levelL4Concept: "Multiplication",
    levelL5Title: "Cave Shares",
    levelL5Subtitle: "Share treasure fairly",
    levelL5Concept: "Division",
    levelL6Title: "Crystal Fractions",
    levelL6Subtitle: "Break wholes into parts",
    levelL6Concept: "Fractions",
    levelL7Title: "Wizard Word Problems",
    levelL7Subtitle: "Read, plan, solve",
    levelL7Concept: "Word problems"
  });

  registerMessages("bg", "core", {
    appTitle: "Магическа Математика",
    appSubtitle: "Уютно приключение с малки вещички и смели задачи.",
    introKicker: "Magic Math Academy",
    introStart: "Започни пътеката",
    mapTitle: "Картата на знанието",
    mapSubtitle: "Помогни на Нора, Дора и Лора да запалят всяка математическа звезда.",
    backToMap: "Обратно към картата",
    starsLabel: "Звезди",
    completionLabel: "Напредък",
    bossTower: "Кулата на предизвикателството",
    bossSubtitle: "Отключва се след 5 завършени урока.",
    practiceGames: "Магически упражнения",
    parentPanel: "Родителски панел",
    parentPanelTitle: "Родителски панел",
    mastery: "Умения",
    needsPractice: "Има нужда от упражнение",
    ready: "Справя се добре",
    reset: "Отново от начало",
    resetConfirm: "Натиснете пак, за да изтриете напредъка",
    cancel: "Отказ",
    languageEnglish: "English",
    languageBulgarian: "Български",
    toggleLanguage: "BG / EN",
    greatJob: "Чудесна работа!",
    bravo: "Браво!",
    tryAgain: "Опитай пак — можеш го!",
    comingAliveKicker: "Скоро оживява",
    comingAliveTitle: "Това заклинание почти е готово",
    comingAliveText: "Пътеката {route} чака следващата вълна на академията.",
    locked: "Заключено",
    unlocked: "Отключено",
    complete: "Завършено",
    totalStars: "Общо звезди {stars}/24",
    percentDone: "{percent}% готово",
    sessionHistory: "История на заниманията",
    noSessions: "Още няма занимания.",
    noMastery: "Още няма добавени уроци. Пътеката е готова.",
    storageWarning: "Напредъкът се пази само за това посещение, защото браузърът блокира записа.",
    accountsTitle: "Кой играе?",
    chooseStudent: "Избери своя герой",
    newStudent: "Нов ученик",
    namePlaceholder: "Напиши име...",
    pickAvatar: "Избери аватар",
    startPlaying: "Започни играта",
    switchStudent: "Смяна на ученик",
    noStudents: "Още няма ученици - създай първия!",
    legacyNote: "Открит е запазен напредък - той ще се прехвърли в първия профил.",
    sessionTime: "Време за занимания",
    minutesShort: "мин",
    perStudent: "По ученици",
    wordsLearned: "Научени думи",
    wordsLearning: "Още се уча",
    wordsDifficult: "Трудни думи",
    vocabButtonTitle: "Тренировка на думи",
    routeLabel: "Екран",
    resultLabel: "Резултат",
    levelTitleFallback: "Урок {number}",
    levelSubtitleFallback: "Малко заклинание за числата",
    levelConceptFallback: "Математическа стъпка",
    levelL0Title: "Първи искри",
    levelL0Subtitle: "Запознай се с числата",
    levelL0Concept: "Броене и разряди",
    levelL1Title: "Лунни сборове",
    levelL1Subtitle: "Събирай с топла светлина",
    levelL1Concept: "Събиране",
    levelL2Title: "Звездни изваждания",
    levelL2Subtitle: "Изваждай спокойно",
    levelL2Concept: "Изваждане",
    levelL3Title: "Отвари по двойки",
    levelL3Subtitle: "Намери приятелски факти",
    levelL3Concept: "Семейства от факти",
    levelL4Title: "Скокове с метла",
    levelL4Subtitle: "Брой през облаците",
    levelL4Concept: "Умножение",
    levelL5Title: "Пещерно делене",
    levelL5Subtitle: "Раздели съкровището честно",
    levelL5Concept: "Деление",
    levelL6Title: "Кристални дроби",
    levelL6Subtitle: "Раздели цялото на части",
    levelL6Concept: "Дроби",
    levelL7Title: "Задачи с магьосници",
    levelL7Subtitle: "Прочети, помисли, реши",
    levelL7Concept: "Текстови задачи"
  });

  language = safeReadLanguage();
  MMA.registerMessages = registerMessages;
  MMA.t = t;
  MMA.setLanguage = setLanguage;
  MMA.getLanguage = getLanguage;
  MMA.toggleLanguage = toggleLanguage;
  MMA.onLanguageChange = onLanguageChange;
  window.MMA = MMA;
}());
