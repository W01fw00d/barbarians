import getCoordinates from "../board/getCoordinates.js";
import Faction from "./Faction.js";

const STARTING_GOLD = 1;

export default function Player(board, boardPainter, browserUtils) {
  Faction.call(this);

  this.gold = STARTING_GOLD;
  this.board = board;
  this.boardPainter = boardPainter;
  this.browserUtils = browserUtils;
}

Player.prototype = Object.create(Faction.prototype);

Player.prototype.gold;

Player.prototype.reset = function () {
  this.units = {
    mobs: [],
    towns: [],
  };
  this.gold = STARTING_GOLD;
};

Player.prototype.setGold = function (gold) {
  this.gold = gold;
};

// upgrade_auto is for AI turn use of this function. In other case, this is invoked by an event_handler
Player.prototype.moveSoldier = function (unit, target) {
  const initialCell = unit.cell.replace("icon", "").split("");
  const finalCell = target.replace("cell", "").replace("#", "").split("");

  const targetCell = getCoordinates(target);
  const isTargetEmpty = targetCell !== null && this.board.isEmpty(targetCell);
  let movement;
  let result;

  //Check how many cells have it move as a total
  movement =
    Math.abs(initialCell[0] - finalCell[0]) +
    Math.abs(finalCell[1] - initialCell[1]);

  if (isTargetEmpty && movement > 0 && movement <= unit.movements) {
    // Move the soldier icon to the selected cell, and calculate movements left
    this.board.removeUnit(unit);
    unit.cell = "icon" + finalCell[0] + "" + finalCell[1] + initialCell[2];
    this.board.addUnit(unit);
    unit.movements -= movement;

    result = unit;

    this.boardPainter.clearCell(initialCell[0], initialCell[1]);
  } else {
    if (unit.player === "human") {
      this.browserUtils.showMessage("Invalid movement");
      result = null;
    }
  }

  return result;
};

// upgrade_auto is for AI turn use of this function. In other case, this is invoked by an event_handler
// TODO: refactor, doesn't make much sense that soldiers and towns share this function
Player.prototype.upgradeMode = function (unit, upgrade) {
  const errorMessage = "You don't have enough 💰!";

  let cell;

  const updateTownHtml = () => {
    document.getElementById("prod").innerHTML =
      `Producing [${unit.stats.quantity}] soldiers with [${unit.stats.quality}] strength each turn.`;

    cell = unit.cell.replace("icon", "#cell");
    cell = cell.substring(0, cell.length - 1);
    const factionTitleMap = {
      roman: () =>
        ` 👥 Quantity: [${unit.stats.quantity}], 💪 Quality: [${unit.stats.quality}]`,
    };

    this.boardPainter.repaintTown(
      cell,
      unit,
      (factionTitleMap[unit.factionTag.toLowerCase()] || (() => ""))()
    );
  };

  if (upgrade === "improve_quantity") {
    if (unit.stats.quantityUpgradePrice <= this.gold) {
      this.setGold(this.gold - unit.stats.quantityUpgradePrice);
      unit.stats.quantityUpgradePrice += unit.stats.quantityUpgradePrice;
      unit.stats.quantity++;

      updateTownHtml();

      //TODO refactor: move all this DOM acceses to DetailsPanelPainter
      document.getElementById("improve_quantity").innerHTML =
        `👥 Improve Quantity (-${unit.stats.quantityUpgradePrice} 💰)`;
    } else {
      this.browserUtils.showMessage(errorMessage);
    }
  } else if (upgrade === "improve_quality") {
    if (unit.stats.qualityUpgradePrice <= this.gold) {
      this.setGold(this.gold - unit.stats.qualityUpgradePrice);
      unit.stats.qualityUpgradePrice += unit.stats.qualityUpgradePrice;
      unit.stats.quality++;

      updateTownHtml();
      document.getElementById("improve_quality").innerHTML =
        `💪 Improve Quality (-${unit.stats.qualityUpgradePrice} 💰)`;
    } else {
      this.browserUtils.showMessage(errorMessage);
    }

    // This is only used by AlliedMobs.
  } else if (upgrade === "improve_strength") {
    if (unit.strength <= this.gold) {
      this.setGold(this.gold - unit.strength);
      unit.strength += unit.strength;

      document.getElementById("strength").innerHTML =
        "Combat strength: [" + unit.strength + "].";
      document.getElementById("improve_strength").innerHTML =
        `💪 Improve Strength (-${unit.strength} 💰)`;

      cell = unit.cell.replace("icon", "#cell");
      cell = cell.substring(0, cell.length - 1);
      this.boardPainter.repaintMob(
        cell,
        unit,
        ` | 🦶 Moves: [${unit.movements}] | 💪 Strength: [${unit.strength}]`
      );
    } else {
      this.browserUtils.showMessage(errorMessage);
    }
  }
};
