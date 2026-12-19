import {
  goldChanged,
  moveRejected,
  soldierUpgraded,
  townUpgraded,
  unitMoved,
  upgradeRejected,
} from "../game/events.js";
import { getAllCells } from "../board/getNeighbours.js";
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

// How many movements it takes to go from one cell to another. The obstacles in the middle don't matter
const getDistance = (from, to) =>
  Math.abs(from.row - to.row) + Math.abs(from.column - to.column);

Player.prototype.canMoveTo = function (unit, position) {
  return (
    this.board.isEmpty(position) &&
    getDistance(unit.position, position) <= unit.movements
  );
};

// Returns the cells where the soldier can move to, and the other ones that it could attack after moving.
// The cells to attack can be empty, but not have an obstacle or a unit of the same player
Player.prototype.getSoldierRange = function (unit) {
  const cells = getAllCells();
  const moves = cells.filter((cell) => this.canMoveTo(unit, cell));

  const canBeAttacked = (cell) => {
    const target = this.board.getUnit(cell);

    return target ? target.player !== unit.player : this.board.isEmpty(cell);
  };
  const isNextToMove = (cell) =>
    moves.some((move) => getDistance(move, cell) === 1);

  return {
    moves,
    attacks: cells.filter(
      (cell) =>
        !moves.includes(cell) && canBeAttacked(cell) && isNextToMove(cell)
    ),
  };
};

// Returns the events of what happened
Player.prototype.moveSoldier = function (unit, targetPosition) {
  const initialPosition = unit.position;

  // There's no target position when the player chooses something that isn't a cell
  if (!targetPosition || !this.canMoveTo(unit, targetPosition)) {
    return [moveRejected(this.name)];
  }

  // Move the soldier to the selected cell, and calculate movements left
  unit.movements -= getDistance(initialPosition, targetPosition);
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
