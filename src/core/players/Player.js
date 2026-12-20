import {
  goldChanged,
  moveRejected,
  soldierUpgraded,
  townUpgraded,
  unitMoved,
  upgradeRejected,
} from "../game/events.js";
import {
  getAllCells,
  getNeighbours,
  isSamePosition,
} from "../board/boardUtils.js";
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

// Returns the empty cells that the unit can reach with its movements left, and how many of them it needs for each one.
// It walks cell by cell: it can cross units of its own player, but not obstacles or other units
Player.prototype.getMoves = function (unit) {
  const canCross = (position) =>
    this.board.isEmpty(position) ||
    this.board.getUnit(position)?.player === unit.player;

  const visited = [{ position: unit.position, cost: 0 }];
  const isVisited = (cell) =>
    visited.some(({ position }) => isSamePosition(position, cell));

  // The list grows while it's being walked, so the closest cells are always visited first
  for (const { position, cost } of visited) {
    if (cost < unit.movements) {
      getNeighbours(position.row, position.column)
        .filter((cell) => canCross(cell) && !isVisited(cell))
        .forEach((cell) => visited.push({ position: cell, cost: cost + 1 }));
    }
  }

  return visited.filter(({ position }) => this.board.isEmpty(position));
};

Player.prototype.canMoveTo = function (unit, target) {
  return this.getMoves(unit).some(({ position }) =>
    isSamePosition(position, target)
  );
};

// Returns the cells where the soldier can move to, and the ones with a unit or a town that it could
// attack or conquer after moving
Player.prototype.getSoldierRange = function (unit) {
  const moves = this.getMoves(unit).map(({ position }) => position);

  const canBeAttacked = (cell) => {
    const target = this.board.getUnit(cell);

    return Boolean(target) && target.player !== unit.player;
  };
  const isNextToMove = (cell) =>
    getNeighbours(cell.row, cell.column).some((neighbour) =>
      moves.some((move) => isSamePosition(move, neighbour))
    );

  return {
    moves,
    attacks: getAllCells().filter(
      (cell) => canBeAttacked(cell) && isNextToMove(cell)
    ),
  };
};

// Returns the events of what happened
Player.prototype.moveSoldier = function (unit, targetPosition) {
  const initialPosition = unit.position;
  // There's no target position when the player chooses something that isn't a cell
  const move =
    targetPosition &&
    this.getMoves(unit).find(({ position }) =>
      isSamePosition(position, targetPosition)
    );

  if (!move) {
    return [moveRejected(this.name)];
  }

  // Move the soldier to the selected cell, and calculate movements left
  unit.movements -= move.cost;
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
