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
Player.prototype.moveSoldier = function (unit, targetPosition) {
  const initialPosition = unit.position;
  let result;

  //Check how many cells have it move as a total
  const getMovement = () =>
    Math.abs(initialPosition.row - targetPosition.row) +
    Math.abs(initialPosition.column - targetPosition.column);

  // There's no target position when the player chooses something that isn't a cell
  if (
    targetPosition &&
    this.board.isEmpty(targetPosition) &&
    getMovement() <= unit.movements
  ) {
    // Move the soldier to the selected cell, and calculate movements left
    unit.movements -= getMovement();
    this.board.moveUnit(unit, targetPosition);

    result = unit;

    this.boardPainter.clearCell(initialPosition);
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

  const updateTownHtml = () => {
    document.getElementById("prod").innerHTML =
      `Producing [${unit.stats.quantity}] soldiers with [${unit.stats.quality}] strength each turn.`;

    const factionTitleMap = {
      roman: () =>
        ` 👥 Quantity: [${unit.stats.quantity}], 💪 Quality: [${unit.stats.quality}]`,
    };

    this.boardPainter.repaintTown(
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

      this.boardPainter.repaintMob(
        unit,
        ` | 🦶 Moves: [${unit.movements}] | 💪 Strength: [${unit.strength}]`
      );
    } else {
      this.browserUtils.showMessage(errorMessage);
    }
  }
};
