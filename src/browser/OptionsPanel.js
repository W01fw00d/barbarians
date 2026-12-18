// The panel where the player can enable or disable the narration, the animations and the modals
export default function OptionsPanel(
  detailsPanelPainter,
  presenter,
  soundManager,
  browserUtils
) {
  const toggleButton = document.getElementById("toggle-options");
  const panel = document.getElementById("options");

  const open = () => {
    toggleButton.innerHTML = "🔼 Close Options ⚙";
    panel.classList.remove("hidden-div");
  };

  this.close = () => {
    toggleButton.innerHTML = "🔽 Open Options ⚙";
    panel.classList.add("hidden-div");
  };

  toggleButton.addEventListener("click", () => {
    detailsPanelPainter.hide();

    if (panel.classList.contains("hidden-div")) {
      open();
    } else {
      this.close();
    }
  });

  document
    .getElementById("close-options")
    .addEventListener("click", this.close);

  const onChange = (id, callback) =>
    document
      .getElementById(id)
      .addEventListener("change", ({ currentTarget }) =>
        callback(currentTarget.checked)
      );

  onChange("enable_narration", (isEnabled) => {
    if (isEnabled) {
      soundManager.narrator.unmute();
    } else {
      soundManager.narrator.mute();
    }
  });

  onChange("enable_animations", (isEnabled) => {
    presenter.enableAnimations = isEnabled;
  });

  onChange("enable_modals", (isEnabled) => {
    if (isEnabled) {
      browserUtils.enableModals();
    } else {
      browserUtils.disableModals();
    }
  });
}
