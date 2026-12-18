// The bar over the board
export default function TopBar() {
  const setDisabled = (isDisabled) =>
    ["end_turn", "reset_map", "toggle-options", "enable_animations"].forEach(
      (id) => {
        document.getElementById(id).disabled = isDisabled;
      }
    );

  this.showAITurn = () => {
    document.getElementById("end_turn").innerHTML = "🤖 AI Turn...";
    setDisabled(true);
  };

  this.showHumanTurn = () => {
    document.getElementById("end_turn").innerHTML =
      "<b>⏩ End turn</b> (+3 💰)";
    setDisabled(false);
  };
}
