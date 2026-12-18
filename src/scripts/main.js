import Game from "./game/Game.js";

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

// TODO: is there a modern js alternative? If not, move it to an utils file https://github.com/W01fw00d/barbarians/issues/90
String.prototype.replaceAt = function (index, character) {
  return (
    this.substr(0, index) + character + this.substr(index + character.length)
  );
};

document.addEventListener("DOMContentLoaded", init);
