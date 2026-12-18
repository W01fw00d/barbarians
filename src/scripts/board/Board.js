// Stores what is in each cell of the board. It's the source of truth for the game logic: the browser only displays it
export default function Board() {
  const units = new Map();
  const obstacles = new Set();

  const getKey = ({ row, column }) => `${row}${column}`;

  this.reset = function () {
    units.clear();
    obstacles.clear();
  };

  this.addObstacle = function (position) {
    obstacles.add(getKey(position));
  };

  this.addUnit = function (unit) {
    units.set(getKey(unit.position), unit);
  };

  this.removeUnit = function (unit) {
    if (this.hasUnit(unit)) {
      units.delete(getKey(unit.position));
    }
  };

  this.moveUnit = function (unit, { row, column }) {
    this.removeUnit(unit);
    unit.position = { row, column };
    this.addUnit(unit);
  };

  this.hasUnit = function (unit) {
    return units.get(getKey(unit.position)) === unit;
  };

  this.getUnit = function (position) {
    return units.get(getKey(position));
  };

  this.isEmpty = function (position) {
    return !units.has(getKey(position)) && !obstacles.has(getKey(position));
  };
}
