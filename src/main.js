import Game from "./Game.js";

function init() {
  const urlParams = new URLSearchParams(window.location.search);

  const muteNarration = urlParams.get("muteNarration") !== null;
  if (muteNarration) {
    document.getElementById("enable_narration").checked = false;
  }

  const disableAnimations = urlParams.get("disableAnimations") !== null;
  if (disableAnimations) {
    document.getElementById("enable_animations").checked = false;
  }

  const disableModals = urlParams.get("disableModals") !== null;
  if (disableModals) {
    document.getElementById("enable_modals").checked = false;
  }

  const seed = urlParams.get("seed");

  new Game(
    urlParams.get("level") || 1,
    muteNarration,
    !disableAnimations,
    !disableModals,
    seed === null ? undefined : Number(seed)
  );
}

document.addEventListener("DOMContentLoaded", init);
