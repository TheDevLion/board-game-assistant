// var language = "pt-br";
var language = "en-us";

const intl = {
  config_h2: {
    "pt-br": "Configurações gerais",
    "en-us": "General settings",
  },
  clock_config_penalty: {
    "pt-br": "Tempo da penalidade",
    "en-us": "Penalty time",
  },
  teams_config_label: {
    "pt-br": "Times",
    "en-us": "Teams",
  },
  add_team: {
    "pt-br": "Adicionar time",
    "en-us": "Add team",
  },
  next_game: {
    "pt-br": "Proximo jogo",
    "en-us": "Next game",
  },
  reset_game: {
    "pt-br": "Resetar dados da pagina",
    "en-us": "Reset page data",
  },
  penalties_label: {
    "pt-br": "Penalidades",
    "en-us": "Penalties",
  },
  score_label: {
    "pt-br": "Vitórias",
    "en-us": "Wins",
  },
  rounds_h2: {
    "pt-br": "Rodadas",
    "en-us": "Rounds",
  },
  round_winner_label: {
    "pt-br": "Vencedor da rodada",
    "en-us": "Round winner",
  },
  round_note_label: {
    "pt-br": "Observação",
    "en-us": "Note",
  },
  add_round: {
    "pt-br": "Registrar rodada",
    "en-us": "Add round",
  },
  toggle_history_show: {
    "pt-br": "Ver histórico",
    "en-us": "View history",
  },
  toggle_history_hide: {
    "pt-br": "Ocultar histórico",
    "en-us": "Hide history",
  },
  alert_game_has_ended: {
    "pt-br": "O jogo terminou!",
    "en-us": "The game has finished!",
  },
  alert_game_has_not_started: {
    "pt-br": "O jogo ainda não começou!",
    "en-us": "The game has not started!",
  },
  alert_resume_game_before_continue: {
    "pt-br": "Retome o jogo antes de continuar!",
    "en-us": "Resume game before continue!",
  },
  alert_clock_config_not_valid: {
    "pt-br": "Os valores definidos para os relógios não são válidos!",
    "en-us": "Defined values are not valid for clock config!",
  },
  alert_min_teams: {
    "pt-br": "Mantenha pelo menos dois times.",
    "en-us": "Keep at least two teams.",
  },
  alert_round_winner_required: {
    "pt-br": "Selecione um vencedor da rodada.",
    "en-us": "Select a round winner.",
  },
  dialog_confirm: {
    "pt-br": "Confirmar",
    "en-us": "Confirm",
  },
  dialog_cancel: {
    "pt-br": "Cancelar",
    "en-us": "Cancel",
  },
  dialog_ok: {
    "pt-br": "Ok",
    "en-us": "Ok",
  },
  dialog_alert_title: {
    "pt-br": "Aviso",
    "en-us": "Notice",
  },
  confirm_reset_title: {
    "pt-br": "Resetar jogo",
    "en-us": "Reset game",
  },
  confirm_reset_message: {
    "pt-br": "Deseja apagar todos os dados e voltar ao padrão?",
    "en-us": "Delete all data and restore defaults?",
  },
  confirm_penalty_title: {
    "pt-br": "Aplicar penalidade",
    "en-us": "Apply penalty",
  },
  confirm_penalty_message: {
    "pt-br": "Deseja aplicar penalidade para",
    "en-us": "Apply penalty to",
  },
  confirm_undo_penalty_title: {
    "pt-br": "Remover penalidade",
    "en-us": "Remove penalty",
  },
  confirm_undo_penalty_message: {
    "pt-br": "Deseja remover penalidade de",
    "en-us": "Remove penalty from",
  },
  removed_team: {
    "pt-br": "Time removido",
    "en-us": "Removed team",
  },
  start_game: {
    "pt-br": "Iniciar/",
    "en-us": "Start/",
  },
  turn_team: {
    "pt-br": "Trocar",
    "en-us": "Turn",
  },
  pause_resume: {
    "pt-br": "Pausar/Retomar",
    "en-us": "Pause/Resume",
  },
  toggle_direction: {
    "pt-br": "Inverter turno",
    "en-us": "Reverse turn",
  },
  penalty_action: {
    "pt-br": "Aplicar",
    "en-us": "Apply",
  },
  undo_penalty_action: {
    "pt-br": "Desfazer",
    "en-us": "Undo",
  },
  title: {
    "pt-br": "Relógio de xadrez com penalidade",
    "en-us": "Penalty Chess Clock",
  },
  "": {
    "pt-br": "",
    "en-us": "",
  },
};

function translate(key) {
  return (document.getElementById(key).innerText = intl[key][language]);
}

function translateOnly(key) {
  return intl[key][language];
}

function renderLanguage() {
  for (let i of Object.keys(intl)) {
    try {
      translate(i);
    } catch (e) {
      // console.error(`Key: ${i}, error = ${e}`)
    }
  }

  if (typeof window.renderAppText === "function") {
    window.renderAppText();
  }
}

function changeLanguage(lang) {
  language = lang;
  renderLanguage();
}

renderLanguage();
