import getCoordinates from "./getCoordinates.js";

// Stores what is in each cell of the board. It's the source of truth for the game logic: the browser only displays it
export default function Board() {
  const units = new Map();
  const obstacles = new Set();

  const getKey = ({ row, column }) => `${row}${column}`;
  const getUnitKey = (unit) => getKey(getCoordinates(unit.cell));

  this.reset = function () {
    units.clear();
    obstacles.clear();
  };

  this.addObstacle = function (cell) {
    obstacles.add(getKey(cell));
  };

  // The position of a unit is the one on its cell property. To move it, remove it, update the property and add it again
  this.addUnit = function (unit) {
    units.set(getUnitKey(unit), unit);
  };

  this.removeUnit = function (unit) {
    if (this.hasUnit(unit)) {
      units.delete(getUnitKey(unit));
    }
  };

  this.hasUnit = function (unit) {
    return units.get(getUnitKey(unit)) === unit;
  };

  this.getUnit = function (cell) {
    return units.get(getKey(cell));
  };

  this.isEmpty = function (cell) {
    return !units.has(getKey(cell)) && !obstacles.has(getKey(cell));
  };
}
