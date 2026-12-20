import {
  destroyUnit,
  endTurn,
  move,
  resetLevel,
  upgrade,
} from "../core/game/commands.js";
import { getPosition } from "./domIds.js";

// Translates what the player does on the browser into commands, or into changes of the selection.
// The listeners are only added once, as the elements they are added to are never replaced
export default function InputHandler(game, board, human) {
  const getElement = (id) => document.getElementById(id);
  const onClick = (id, callback) =>
    getElement(id).addEventListener("click", callback);

  // Elements like the mountains are inside of a cell, so they count as that cell
  const getCell = (event) => event.target.closest(".cell");

  const isHumanSoldier = (unit) =>
    unit?.player === "human" && unit.typeTag === "Soldier";

  onClick("board", (event) => {
    const cell = getCell(event);
    if (!cell) {
      return;
    }

    const position = getPosition(cell.id);
    const { selectedUnit } = game;

    if (event.target.classList.contains("icon")) {
      const unit = board.getUnit(position);

      if (unit === selectedUnit) {
        game.clearSelection();
      } else {
        game.selectUnit(unit);
      }
    } else if (
      isHumanSoldier(selectedUnit) &&
      human.canMoveTo(selectedUnit, position)
    ) {
      game.dispatch(move(selectedUnit, position));
    }
  });

  getElement("board").addEventListener("dragstart", (event) => {
    const unit = event.target.closest(".icon-wrapper");

    if (unit) {
      event.dataTransfer.setData("Text", unit.id);
    }
  });

  getElement("board").addEventListener("dragover", (event) => {
    if (getCell(event)) {
      event.preventDefault();
    }
  });

  getElement("board").addEventListener("drop", (event) => {
    const cell = getCell(event);
    if (!cell) {
      return;
    }
    event.preventDefault();

    const draggedId = event.dataTransfer.getData("Text");
    const draggedPosition = getPosition(draggedId.replace("tooltip", "icon"));
    const unit = draggedPosition && board.getUnit(draggedPosition);

    if (isHumanSoldier(unit)) {
      game.dispatch(move(unit, getPosition(cell.id)));
    }
  });

  // Opening the options also closes the details panel
  ["close", "toggle-options"].forEach((id) =>
    onClick(id, () => game.clearSelection())
  );

  ["quantity", "quality", "strength"].forEach((stat) =>
    onClick(`improve_${stat}`, () =>
      game.dispatch(upgrade(game.selectedUnit, stat))
    )
  );

  onClick("destroy", () => {
    if (confirm("Do you want to destroy the current soldier?")) {
      game.dispatch(destroyUnit(game.selectedUnit));
    }
  });

  onClick("end_turn", () => game.dispatch(endTurn()));

  onClick("reset_map", () => {
    if (confirm("⏮ Reset current map?")) {
      game.dispatch(resetLevel());
    }
  });
}
