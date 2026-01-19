if (typeof translateOnly !== "function") {
  window.translateOnly = function (key) {
    return key;
  };
}

if (typeof changeLanguage !== "function") {
  window.changeLanguage = function () {};
}

var elements = {
  header: document.getElementById("settings"),
  collapseButton: document.getElementById("collapse"),
  teamsArea: document.getElementById("teams-area"),
  startTurn: document.getElementById("start-turn"),
  toggleDirection: document.getElementById("toggle_direction"),
  pauseResume: document.getElementById("pause-resume"),
  teamConfigList: document.getElementById("team-config-list"),
  addTeam: document.getElementById("add_team"),
  nextGame: document.getElementById("next_game"),
  resetGame: document.getElementById("reset_game"),
  penaltyInput: document.getElementById("time-penalty"),
  roundWinner: document.getElementById("round-winner"),
  roundNote: document.getElementById("round-note"),
  addRound: document.getElementById("add_round"),
  roundsHistory: document.getElementById("rounds-history"),
  toggleHistory: document.getElementById("toggle_history"),
  flags: document.getElementById("flags"),
  dialog: document.getElementById("confirm-dialog"),
  dialogTitle: document.getElementById("dialog-title"),
  dialogMessage: document.getElementById("dialog-message"),
  dialogConfirm: document.getElementById("dialog-confirm"),
  dialogCancel: document.getElementById("dialog-cancel"),
};

function bindDurationInput(input) {
  if (!input) return;
  input.value = formatDurationInput(input.value);
  input.addEventListener("input", function () {
    var cursorPos = input.selectionStart || 0;
    var result = formatDurationPartial(input.value, cursorPos);
    input.value = result.value;
    input.setSelectionRange(result.cursor, result.cursor);
  });
  input.addEventListener("blur", function () {
    input.value = formatDurationInput(input.value);
  });
}

function updateTeamCard(team) {
  var card = document.querySelector('.team-card[data-team-id="' + team.id + '"]');
  if (!card) return;
  var nameEl = card.querySelector(".team-name");
  var clockEl = card.querySelector(".team-clock");
  var penaltiesEl = card.querySelector(".penalties-count");
  var scoreEl = card.querySelector(".score-count");
  if (!nameEl || !clockEl || !penaltiesEl || !scoreEl) return;
  nameEl.innerText = team.name;
  clockEl.innerText = convertSecondsToTime(team.currentSeconds);
  penaltiesEl.innerText = team.penalties;
  scoreEl.innerText = team.score;
}

function renderTeams() {
  elements.teamsArea.innerHTML = "";

  state.teams.forEach(function (team) {
    var card = document.createElement("div");
    card.className = "team-card";
    card.dataset.teamId = team.id;
    card.innerHTML =
      '<div class="team-header">' +
      '<span class="turn-indicator">&gt;</span>' +
      '<p class="team-name"></p>' +
      '<span class="team-wins"><span class="score-label">' +
      translateOnly("score_label") +
      '</span> <span class="score-count"></span></span>' +
      "</div>" +
      '<div class="clock-row">' +
      '<div class="team-clock"></div>' +
      '<div class="penalty-line">' +
      '<span class="penalties-label">' +
      translateOnly("penalties_label") +
      "</span>" +
      '<span class="penalties-count"></span>' +
      '<button class="icon-button" data-action="penalty" type="button">' +
      translateOnly("penalty_action") +
      "</button>" +
      '<button class="icon-button" data-action="undo-penalty" type="button">' +
      translateOnly("undo_penalty_action") +
      "</button>" +
      "</div>" +
      "</div>";

    elements.teamsArea.appendChild(card);
    updateTeamCard(team);
  });

  updateTurnIndicators();
}

function renderConfigTeams() {
  elements.teamConfigList.innerHTML = "";

  state.teams.forEach(function (team) {
    var row = document.createElement("div");
    row.className = "config-row";
    row.dataset.teamId = team.id;
    row.innerHTML =
      '<input class="team-name-input" type="text" />' +
      '<input class="team-time-input" type="text" placeholder="00:00:00" />' +
      '<button class="remove-team" type="button">Delete</button>';
    row.querySelector(".team-name-input").value = team.name;
    var timeInput = row.querySelector(".team-time-input");
    timeInput.value = convertSecondsToTime(team.initialSeconds);
    bindDurationInput(timeInput);
    row.querySelector(".remove-team").disabled = state.teams.length <= 2;
    elements.teamConfigList.appendChild(row);
  });

  elements.penaltyInput.value = convertSecondsToTime(state.penaltySeconds);
  bindDurationInput(elements.penaltyInput);
}

function renderRoundOptions() {
  elements.roundWinner.innerHTML = "";
  var placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "--";
  elements.roundWinner.appendChild(placeholder);

  state.teams.forEach(function (team) {
    var option = document.createElement("option");
    option.value = team.id;
    option.textContent = team.name;
    elements.roundWinner.appendChild(option);
  });
}

function renderRoundsHistory() {
  elements.roundsHistory.innerHTML = "";

  state.rounds
    .slice()
    .reverse()
    .forEach(function (round, index) {
      var team = getTeamById(round.winnerId);
      var winnerName = team ? team.name : translateOnly("removed_team");
      var item = document.createElement("div");
      item.className = "history-item";
      var roundIndex = state.rounds.length - index;
      var timestamp = new Date(round.timestamp).toLocaleString();
      var noteText = round.note ? " - " + round.note : "";
      item.innerHTML =
        "<strong>#" + roundIndex + "</strong> " +
        winnerName +
        noteText +
        ' <span class="history-time">(' +
        timestamp +
        ")</span>";
      elements.roundsHistory.appendChild(item);
    });
}

function updateTurnIndicators() {
  var activeCard = null;
  state.teams.forEach(function (team, index) {
    var card = document.querySelector('.team-card[data-team-id="' + team.id + '"]');
    if (!card) return;
    if (!state.isGameStarted || state.isGameFinished) {
      card.classList.remove("is-active");
      return;
    }
    if (index === state.activeTeamIndex) {
      card.classList.add("is-active");
      activeCard = card;
    } else {
      card.classList.remove("is-active");
    }
  });

  if (activeCard) {
    activeCard.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function updateHistoryToggle() {
  var isHidden = elements.roundsHistory.classList.contains("is-hidden");
  elements.toggleHistory.innerText = isHidden
    ? translateOnly("toggle_history_show")
    : translateOnly("toggle_history_hide");
}

function updateDirectionButton() {
  var nextIndex = state.teams.length
    ? (state.activeTeamIndex + state.turnDirection + state.teams.length) % state.teams.length
    : 0;
  var nextTeam = state.teams[nextIndex] ? state.teams[nextIndex].name : "-";
  elements.toggleDirection.innerText = translateOnly("toggle_direction") + ": " + nextTeam;
}

function setMenuCollapsed(collapsed) {
  state.isMenuCollapsed = collapsed;
  elements.header.classList.toggle("is-collapsed", collapsed);
  elements.collapseButton.innerText = collapsed ? "v" : "^";
  elements.collapseButton.setAttribute("aria-expanded", String(!collapsed));
}

function showConfirmDialog(options) {
  return new Promise(function (resolve) {
    elements.dialogTitle.innerText = options.title;
    elements.dialogMessage.innerText = options.message;
    elements.dialogConfirm.innerText = options.confirmText;
    elements.dialogCancel.innerText = options.cancelText;
    elements.dialogCancel.classList.remove("is-hidden");
    elements.dialog.classList.remove("is-hidden");

    function cleanup(result) {
      elements.dialog.classList.add("is-hidden");
      elements.dialogConfirm.onclick = null;
      elements.dialogCancel.onclick = null;
      elements.dialog.onclick = null;
      resolve(result);
    }

    elements.dialogConfirm.onclick = function () {
      cleanup(true);
    };
    elements.dialogCancel.onclick = function () {
      cleanup(false);
    };
    elements.dialog.onclick = function (event) {
      if (event.target === elements.dialog) cleanup(false);
    };
  });
}

function showAlertDialog(message) {
  return new Promise(function (resolve) {
    elements.dialogTitle.innerText = translateOnly("dialog_alert_title");
    elements.dialogMessage.innerText = message;
    elements.dialogConfirm.innerText = translateOnly("dialog_ok");
    elements.dialogCancel.classList.add("is-hidden");
    elements.dialog.classList.remove("is-hidden");

    function cleanup() {
      elements.dialog.classList.add("is-hidden");
      elements.dialogConfirm.onclick = null;
      elements.dialogCancel.onclick = null;
      elements.dialog.onclick = null;
      resolve();
    }

    elements.dialogConfirm.onclick = cleanup;
    elements.dialog.onclick = function (event) {
      if (event.target === elements.dialog) cleanup();
    };
  });
}

window.renderAppText = function () {
  renderTeams();
  renderConfigTeams();
  renderRoundOptions();
  updateHistoryToggle();
  updateDirectionButton();
};

if (typeof renderLanguage === "function") {
  renderLanguage();
}
