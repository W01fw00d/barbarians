import {
  goldChanged,
  moveRejected,
  soldierUpgraded,
  townUpgraded,
  unitMoved,
  upgradeRejected,
} from "../game/events.js";
import Faction from "./Faction.js";

const STARTING_GOLD = 1;

export default function Player(board) {
  Faction.call(this);

  this.gold = STARTING_GOLD;
  this.board = board;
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

// Returns the events of what happened
Player.prototype.moveSoldier = function (unit, targetPosition) {
  const initialPosition = unit.position;

  //Check how many cells have it move as a total
  const getMovement = () =>
    Math.abs(initialPosition.row - targetPosition.row) +
    Math.abs(initialPosition.column - targetPosition.column);

  // There's no target position when the player chooses something that isn't a cell
  if (
    !targetPosition ||
    !this.board.isEmpty(targetPosition) ||
    getMovement() > unit.movements
  ) {
    return [moveRejected(this.name)];
  }

  // Move the soldier to the selected cell, and calculate movements left
  unit.movements -= getMovement();
  this.board.moveUnit(unit, targetPosition);

  return [unitMoved(unit, initialPosition)];
};

// Improves the "quantity" or the "quality" of the soldiers of a town. Returns the events of what happened
Player.prototype.upgradeTown = function (town, stat) {
  const { stats } = town;
  const price = `${stat}UpgradePrice`;

  if (stats[price] > this.gold) {
    return [upgradeRejected(this.name)];
  }

  this.gold -= stats[price];
  stats[price] *= 2;
  stats[stat]++;

  return [goldChanged(this), townUpgraded(town)];
};

//TODO improving the strenght of a unit should remove its left movements
// Returns the events of what happened
Player.prototype.upgradeSoldier = function (unit) {
  if (unit.strength > this.gold) {
    return [upgradeRejected(this.name)];
  }

  this.gold -= unit.strength;
  unit.strength *= 2;

  return [goldChanged(this), soldierUpgraded(unit)];
};
