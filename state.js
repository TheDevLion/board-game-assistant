var state = {
  teams: [],
  penaltySeconds: 45,
  activeTeamIndex: 0,
  turnDirection: 1,
  isMenuCollapsed: false,
  isGamePaused: true,
  isGameStarted: false,
  isGameFinished: true,
  rounds: [],
  nextTeamId: 1,
  clockInterval: null,
};

var STORAGE_KEY = "board-game-assistant-state";

function getDefaultTeamName(index) {
  var base = typeof language !== "undefined" && language === "en-us" ? "Team" : "Time";
  return base + " " + String.fromCharCode(65 + index);
}

function createTeam(name, seconds) {
  return {
    id: "team-" + state.nextTeamId++,
    name: name,
    initialSeconds: seconds,
    currentSeconds: seconds,
    penalties: 0,
    score: 0,
  };
}

function buildDefaultState() {
  var defaultSeconds = 300;
  return {
    teams: [
      {
        id: "team-1",
        name: getDefaultTeamName(0),
        initialSeconds: defaultSeconds,
        currentSeconds: defaultSeconds,
        penalties: 0,
        score: 0,
      },
      {
        id: "team-2",
        name: getDefaultTeamName(1),
        initialSeconds: defaultSeconds,
        currentSeconds: defaultSeconds,
        penalties: 0,
        score: 0,
      },
    ],
    penaltySeconds: 45,
    rounds: [],
    nextTeamId: 3,
    turnDirection: 1,
  };
}

function sanitizeStoredTeam(team, fallbackIndex) {
  var safeName = typeof team.name === "string" && team.name.trim()
    ? team.name.trim()
    : getDefaultTeamName(fallbackIndex);
  var initialSeconds = Number(team.initialSeconds);
  var currentSeconds = Number(team.currentSeconds);
  var penalties = Number(team.penalties);
  var score = Number(team.score);
  return {
    id: typeof team.id === "string" ? team.id : "team-" + (fallbackIndex + 1),
    name: safeName,
    initialSeconds: Number.isFinite(initialSeconds) ? initialSeconds : 300,
    currentSeconds: Number.isFinite(currentSeconds)
      ? currentSeconds
      : (Number.isFinite(initialSeconds) ? initialSeconds : 300),
    penalties: Number.isFinite(penalties) ? penalties : 0,
    score: Number.isFinite(score) ? score : 0,
  };
}

function loadStateFromStorage() {
  try {
    var stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    var parsed = JSON.parse(stored);
    if (!parsed || !Array.isArray(parsed.teams) || parsed.teams.length < 2) {
      return null;
    }

    var teams = parsed.teams.map(function (team, index) {
      return sanitizeStoredTeam(team, index);
    });

    return {
      teams: teams,
      penaltySeconds: Number.isFinite(Number(parsed.penaltySeconds)) ? Number(parsed.penaltySeconds) : 45,
      rounds: Array.isArray(parsed.rounds) ? parsed.rounds : [],
      nextTeamId: Number.isFinite(Number(parsed.nextTeamId))
        ? Number(parsed.nextTeamId)
        : teams.length + 1,
      turnDirection: Number(parsed.turnDirection) === -1 ? -1 : 1,
    };
  } catch (error) {
    return null;
  }
}

function saveStateToStorage() {
  var payload = {
    teams: state.teams.map(function (team) {
      return {
        id: team.id,
        name: team.name,
        initialSeconds: team.initialSeconds,
        currentSeconds: team.currentSeconds,
        penalties: team.penalties,
        score: team.score,
      };
    }),
    penaltySeconds: state.penaltySeconds,
    rounds: state.rounds,
    nextTeamId: state.nextTeamId,
    turnDirection: state.turnDirection,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    // Ignore storage errors to keep the app running.
  }
}
