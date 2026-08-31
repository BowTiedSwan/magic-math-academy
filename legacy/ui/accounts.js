(function () {
  "use strict";

  var MMA = window.MMA || {};

  function avatarSrc(avatar) {
    return "assets/avatars/a" + avatar + ".jpg";
  }

  function makeAvatar(avatar, className, name) {
    return MMA.el("img", {
      className: className,
      attrs: { src: avatarSrc(avatar), alt: name || "", width: "64", height: "64" }
    });
  }

  function countCompleted(mastery) {
    return (mastery || []).filter(function (item) {
      return item && item.completed;
    }).length;
  }

  function studentCard(ctx, user) {
    var snapshot = MMA.state.snapshotFor(user.id);
    var button = MMA.el("button", {
      className: "student-card",
      attrs: { type: "button" },
      children: [
        makeAvatar(user.avatar, "student-avatar", user.name),
        MMA.el("strong", { text: user.name }),
        MMA.el("span", { className: "muted", text: ctx.t("core.totalStars", { stars: MMA.formatNumber(snapshot.totalStars || 0) }) }),
        MMA.el("span", { className: "student-progress", text: ctx.t("core.percentDone", { percent: Math.round((countCompleted(snapshot.mastery) / 8) * 100) }) })
      ]
    });
    return button;
  }

  function renderAccounts(ctx) {
    var cleanup = [];
    var selectedAvatar = 1;
    var users = MMA.users ? MMA.users.list() : [];
    var lang = MMA.languageToggle ? MMA.languageToggle() : null;
    var nameInput = MMA.el("input", {
      attrs: {
        type: "text",
        maxlength: "20",
        autocomplete: "off",
        placeholder: ctx.t("core.namePlaceholder"),
        "aria-label": ctx.t("core.namePlaceholder")
      }
    });
    var startButton = MMA.el("button", {
      className: "magic-button",
      text: ctx.t("core.startPlaying"),
      attrs: { type: "button", disabled: "disabled" }
    });
    var avatarGrid = MMA.el("div", { className: "avatar-grid", attrs: { role: "radiogroup", "aria-label": ctx.t("core.pickAvatar") } });

    function setSelectedAvatar(nextAvatar) {
      selectedAvatar = nextAvatar;
      MMA.qa(".avatar-option", avatarGrid).forEach(function (option) {
        var isSelected = Number(option.dataset.avatar) === selectedAvatar;
        option.classList.toggle("is-selected", isSelected);
        option.setAttribute("aria-checked", isSelected ? "true" : "false");
      });
    }

    function refreshStart() {
      if (nameInput.value.trim()) {
        startButton.removeAttribute("disabled");
      } else {
        startButton.setAttribute("disabled", "disabled");
      }
    }

    for (var avatar = 1; avatar <= 10; avatar += 1) {
      (function (avatarId) {
        var option = MMA.el("button", {
          className: "avatar-option" + (avatarId === selectedAvatar ? " is-selected" : ""),
          attrs: { type: "button", role: "radio", "aria-checked": avatarId === selectedAvatar ? "true" : "false" },
          dataset: { avatar: avatarId },
          children: [makeAvatar(avatarId, "avatar-choice", ctx.t("core.pickAvatar") + " " + avatarId)]
        });
        cleanup.push(MMA.on(option, "click", function () {
          setSelectedAvatar(avatarId);
        }));
        avatarGrid.appendChild(option);
      }(avatar));
    }

    cleanup.push(MMA.on(nameInput, "input", refreshStart));
    cleanup.push(MMA.on(nameInput, "keydown", function (event) {
      if (event.key === "Enter" && nameInput.value.trim()) {
        startButton.click();
      }
    }));
    cleanup.push(MMA.on(startButton, "click", function () {
      if (!nameInput.value.trim()) {
        return;
      }
      MMA.users.create(nameInput.value, selectedAvatar);
      ctx.navigate("intro");
    }));

    var studentGrid = MMA.el("div", { className: "student-grid" });
    if (users.length) {
      users.forEach(function (user) {
        var card = studentCard(ctx, user);
        cleanup.push(MMA.on(card, "click", function () {
          MMA.users.setActive(user.id);
          ctx.navigate("intro");
        }));
        studentGrid.appendChild(card);
      });
    } else {
      studentGrid.appendChild(MMA.el("div", { className: "tip-strip", children: [
        MMA.el("span", { className: "tip-label", text: ctx.t("core.newStudent") }),
        MMA.el("p", { text: ctx.t("core.noStudents") })
      ] }));
    }

    var legacyNote = MMA.users && MMA.users.legacyExists() ? MMA.el("div", { className: "tip-strip", children: [
      MMA.el("span", { className: "tip-label", text: ctx.t("core.starsLabel") }),
      MMA.el("p", { text: ctx.t("core.legacyNote") })
    ] }) : null;

    var formCard = MMA.el("div", { className: "task-card new-student-card", children: [
      MMA.el("p", { className: "kicker", text: ctx.t("core.newStudent") }),
      MMA.el("label", { className: "field-stack", children: [
        MMA.el("span", { className: "muted", text: ctx.t("core.namePlaceholder") }),
        nameInput
      ] }),
      MMA.el("div", { className: "field-stack", children: [
        MMA.el("span", { className: "muted", text: ctx.t("core.pickAvatar") }),
        avatarGrid
      ] }),
      startButton
    ] });

    var screen = MMA.el("section", { className: "screen account-screen", children: [
      MMA.el("div", { className: "screen-actions", children: [MMA.el("span"), lang] }),
      MMA.el("div", { className: "card account-card", children: [
        MMA.el("p", { className: "kicker", text: ctx.t("core.appTitle") }),
        MMA.el("h1", { className: "magic-title", text: ctx.t("core.accountsTitle") }),
        MMA.ui && MMA.ui.goalBanner ? MMA.ui.goalBanner("core.chooseStudent") : MMA.el("p", { text: ctx.t("core.chooseStudent") }),
        legacyNote,
        studentGrid,
        formCard
      ] })
    ] });
    ctx.root.appendChild(screen);
    ctx.animate(screen.querySelector(".account-card"), "card-enter");
    refreshStart();
    return { cleanup: function () { cleanup.forEach(function (off) { off(); }); } };
  }

  MMA.accounts = { render: renderAccounts };
  MMA.registerRoute("accounts", renderAccounts);
  window.MMA = MMA;
}());
