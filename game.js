function resetToDefaultState() {
  var defaults = buildDefaultState();
  state.teams = defaults.teams;
  state.penaltySeconds = defaults.penaltySeconds;
  state.rounds = defaults.rounds;
  state.nextTeamId = defaults.nextTeamId;
  state.turnDirection = defaults.turnDirection;
  state.isGamePaused = true;
  state.isGameStarted = false;
  state.isGameFinished = true;
  state.activeTeamIndex = 0;
  pauseClock();
  renderTeams();
  renderConfigTeams();
  renderRoundOptions();
  renderRoundsHistory();
  updateHistoryToggle();
  updateDirectionButton();
  saveStateToStorage();
}

function getTeamById(teamId) {
  return state.teams.find(function (team) {
    return team.id === teamId;
  });
}

function stopGame() {
  pauseClock();
  state.isGamePaused = true;
  state.isGameStarted = false;
  state.isGameFinished = true;
  state.activeTeamIndex = 0;
  updateTurnIndicators();
}

function pauseClock() {
  if (state.clockInterval) {
    clearInterval(state.clockInterval);
    state.clockInterval = null;
  }
  state.isGamePaused = true;
  elements.pauseResume.classList.add("is-paused");
  elements.startTurn.classList.remove("is-running");
}

function resumeClock() {
  if (state.clockInterval) return;
  state.clockInterval = setInterval(tickActiveTeam, 1000);
  state.isGamePaused = false;
  elements.pauseResume.classList.remove("is-paused");
  elements.startTurn.classList.add("is-running");
}

function tickActiveTeam() {
  var activeTeam = state.teams[state.activeTeamIndex];
  if (!activeTeam) return;
  if (activeTeam.currentSeconds <= 0) {
    finishGame();
    return;
  }
  activeTeam.currentSeconds -= 1;
  updateTeamCard(activeTeam);
  saveStateToStorage();
  if (activeTeam.currentSeconds <= 0) {
    finishGame();
  }
}

function finishGame() {
  pauseClock();
  state.isGameFinished = true;
  state.isGamePaused = true;
}

function resetTeamClocks() {
  state.teams.forEach(function (team) {
    team.currentSeconds = team.initialSeconds;
    team.penalties = 0;
    updateTeamCard(team);
  });
  saveStateToStorage();
}

function resetCurrentGame() {
  pauseClock();
  resetTeamClocks();
  state.isGamePaused = true;
  state.isGameStarted = false;
  state.isGameFinished = true;
  state.activeTeamIndex = 0;
  updateTurnIndicators();
  elements.pauseResume.classList.add("is-paused");
  elements.startTurn.classList.remove("is-running");
  saveStateToStorage();
}

function handleGameClock() {
  if (state.isGameFinished && state.isGameStarted) {
    resetTeamClocks();
    state.isGameStarted = false;
  }

  if (state.isGameStarted && state.isGamePaused) {
    alert(translateOnly("alert_resume_game_before_continue"));
    return;
  }

  if (!state.isGameStarted) {
    var allZero = state.teams.every(function (team) {
      return team.currentSeconds <= 0;
    });
    if (allZero) {
      resetTeamClocks();
    }
    state.activeTeamIndex = 0;
    state.isGameStarted = true;
  } else {
    state.activeTeamIndex =
      (state.activeTeamIndex + state.turnDirection + state.teams.length) %
      state.teams.length;
  }

  state.isGameFinished = false;
  pauseClock();
  resumeClock();
  updateTurnIndicators();
}

function pauseResumeClock() {
  if (state.isGameFinished && state.isGameStarted) {
    alert(translateOnly("alert_game_has_ended"));
    return;
  }

  if (!state.isGameStarted) {
    alert(translateOnly("alert_game_has_not_started"));
    return;
  }

  if (!state.isGamePaused) {
    pauseClock();
  } else {
    resumeClock();
  }
}

function applyPenalty(teamId) {
  var team = getTeamById(teamId);
  if (!team) return;
  var newValue = Math.max(0, team.currentSeconds - state.penaltySeconds);
  team.currentSeconds = newValue;
  team.penalties += 1;
  updateTeamCard(team);
  saveStateToStorage();
  if (newValue === 0) {
    finishGame();
  }
}

function undoPenalty(teamId) {
  var team = getTeamById(teamId);
  if (!team) return;
  if (team.penalties <= 0) return;
  team.currentSeconds += state.penaltySeconds;
  team.penalties -= 1;
  updateTeamCard(team);
  saveStateToStorage();
}

function applyConfig() {
  pauseClock();

  var rows = Array.from(elements.teamConfigList.querySelectorAll(".config-row"));
  var updatedTeams = [];

  for (var i = 0; i < rows.length; i += 1) {
    var row = rows[i];
    var teamId = row.dataset.teamId;
    var nameInput = row.querySelector(".team-name-input").value.trim();
    var timeInput = row.querySelector(".team-time-input");
    var timeValue = formatDurationInput(timeInput.value);
    timeInput.value = timeValue;
    var timeSeconds = convertTimeToSeconds(timeValue);
    if (!Number.isFinite(timeSeconds)) {
      alert(translateOnly("alert_clock_config_not_valid"));
      return;
    }
    var current = getTeamById(teamId);
    var defaultName = getDefaultTeamName(i);
    updatedTeams.push({
      id: teamId,
      name: nameInput || defaultName,
      initialSeconds: timeSeconds,
      currentSeconds: timeSeconds,
      penalties: 0,
      score: current ? current.score : 0,
    });
  }

  elements.penaltyInput.value = formatDurationInput(elements.penaltyInput.value);
  var penaltySeconds = convertTimeToSeconds(elements.penaltyInput.value);
  if (!Number.isFinite(penaltySeconds)) {
    alert(translateOnly("alert_clock_config_not_valid"));
    return;
  }

  state.teams = updatedTeams;
  state.penaltySeconds = penaltySeconds;
  stopGame();
  renderTeams();
  renderConfigTeams();
  renderRoundOptions();
  renderRoundsHistory();
  setMenuCollapsed(true);
  saveStateToStorage();
}

function addTeam() {
  var seconds = state.teams[0] ? state.teams[0].initialSeconds : 300;
  state.teams.push(createTeam(getDefaultTeamName(state.teams.length), seconds));
  stopGame();
  renderTeams();
  renderConfigTeams();
  renderRoundOptions();
  saveStateToStorage();
}

function removeTeam(teamId) {
  if (state.teams.length <= 2) {
    alert(translateOnly("alert_min_teams"));
    return;
  }
  state.teams = state.teams.filter(function (team) {
    return team.id !== teamId;
  });
  stopGame();
  renderTeams();
  renderConfigTeams();
  renderRoundOptions();
  renderRoundsHistory();
  saveStateToStorage();
}

function updateScore(teamId, delta) {
  var team = getTeamById(teamId);
  if (!team) return;
  var next = team.score + delta;
  team.score = next < 0 ? 0 : next;
  updateTeamCard(team);
  saveStateToStorage();
}

function addRound() {
  var winnerId = elements.roundWinner.value;
  if (!winnerId) {
    showAlertDialog(translateOnly("alert_round_winner_required"));
    return;
  }

  var note = elements.roundNote.value.trim();
  state.rounds.push({
    id: "round-" + state.rounds.length,
    winnerId: winnerId,
    note: note,
    timestamp: new Date().toISOString(),
  });

  updateScore(winnerId, 1);
  elements.roundNote.value = "";
  renderRoundsHistory();
  saveStateToStorage();
}

function toggleHistory() {
  elements.roundsHistory.classList.toggle("is-hidden");
  updateHistoryToggle();
}

function handleTeamAction(event) {
  var button = event.target.closest("button[data-action]");
  if (!button) return;
  var card = button.closest(".team-card");
  if (!card) return;
  var teamId = card.dataset.teamId;
  var action = button.dataset.action;

  if (state.isGameFinished) {
    if (!state.isGameStarted) alert(translateOnly("alert_game_has_not_started"));
    else alert(translateOnly("alert_game_has_ended"));
    return;
  }

  if (action === "penalty") {
    showConfirmDialog({
      title: translateOnly("confirm_penalty_title"),
      message: translateOnly("confirm_penalty_message") + " " + getTeamById(teamId).name + "?",
      confirmText: translateOnly("dialog_confirm"),
      cancelText: translateOnly("dialog_cancel"),
    }).then(function (confirmed) {
      if (confirmed) applyPenalty(teamId);
    });
  }

  if (action === "undo-penalty") {
    showConfirmDialog({
      title: translateOnly("confirm_undo_penalty_title"),
      message: translateOnly("confirm_undo_penalty_message") + " " + getTeamById(teamId).name + "?",
      confirmText: translateOnly("dialog_confirm"),
      cancelText: translateOnly("dialog_cancel"),
    }).then(function (confirmed) {
      if (confirmed) undoPenalty(teamId);
    });
  }
}

function handleConfigActions(event) {
  var button = event.target.closest(".remove-team");
  if (!button) return;
  var row = button.closest(".config-row");
  if (!row) return;
  removeTeam(row.dataset.teamId);
}

function handleFlagsClick(event) {
  var flag = event.target.closest(".language-button");
  if (!flag) return;
  changeLanguage(flag.dataset.lang);
}

function init() {
  var stored = loadStateFromStorage();
  var initial = stored || buildDefaultState();
  state.teams = initial.teams;
  state.penaltySeconds = initial.penaltySeconds;
  state.rounds = initial.rounds;
  state.nextTeamId = initial.nextTeamId;
  state.turnDirection = initial.turnDirection || 1;
  state.isGamePaused = true;
  state.isGameStarted = false;
  state.isGameFinished = true;
  state.activeTeamIndex = 0;

  renderTeams();
  renderConfigTeams();
  renderRoundOptions();
  renderRoundsHistory();
  setMenuCollapsed(true);
  updateHistoryToggle();
  updateDirectionButton();
  elements.pauseResume.classList.add("is-paused");
  elements.startTurn.classList.remove("is-running");

  elements.startTurn.addEventListener("click", handleGameClock);
  elements.toggleDirection.addEventListener("click", function () {
    state.turnDirection = state.turnDirection === 1 ? -1 : 1;
    saveStateToStorage();
    updateDirectionButton();
  });
  elements.pauseResume.addEventListener("click", pauseResumeClock);
  elements.teamsArea.addEventListener("click", handleTeamAction);
  elements.addTeam.addEventListener("click", addTeam);
  elements.nextGame.addEventListener("click", resetCurrentGame);
  elements.resetGame.addEventListener("click", function () {
    showConfirmDialog({
      title: translateOnly("confirm_reset_title"),
      message: translateOnly("confirm_reset_message"),
      confirmText: translateOnly("dialog_confirm"),
      cancelText: translateOnly("dialog_cancel"),
    }).then(function (confirmed) {
      if (confirmed) resetToDefaultState();
    });
  });
  elements.teamConfigList.addEventListener("click", handleConfigActions);
  elements.addRound.addEventListener("click", addRound);
  elements.toggleHistory.addEventListener("click", toggleHistory);
  elements.flags.addEventListener("click", handleFlagsClick);
  elements.collapseButton.addEventListener("click", function () {
    setMenuCollapsed(!state.isMenuCollapsed);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
