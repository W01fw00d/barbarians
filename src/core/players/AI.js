import { getNeighbours } from "../board/boardUtils.js";
import Player from "./Player.js";

export default function AI(board, random) {
  Player.call(this, board);
  this.random = random;

  this.name = "ai";
}

AI.prototype = Object.create(Player.prototype);

AI.prototype.shuffle = function (array) {
  let currentIndex = array.length,
    temporaryValue,
    randomIndex;

  // While there remain elements to shuffle...
  while (0 !== currentIndex) {
    // Pick a remaining element...
    randomIndex = Math.floor(this.random.next() * currentIndex);
    currentIndex -= 1;

    // And swap it with the current element.
    temporaryValue = array[currentIndex];
    array[currentIndex] = array[randomIndex];
    array[randomIndex] = temporaryValue;
  }

  return array;
};

// Chooses the moves of its soldiers one by one: each one has to be done before asking for the next one.
// It behaves quite randomly for now
AI.prototype.chooseMoves = function* () {
  const activeSoldiers = this.units.mobs.filter(
    () => Math.round(this.random.next() * 5) !== 1
  );

  while (activeSoldiers.length > 0) {
    const unit = activeSoldiers.pop();

    yield { unit, to: this.chooseRandomTarget(unit) };
  }
};

// Chooses the upgrades of its towns one by one: each one has to be done before asking for the next one
AI.prototype.chooseUpgrades = function* () {
  // Randomly reorder towns array
  for (const town of this.shuffle(this.units.towns)) {
    // If random number is 1, quality won't be improved; if it's 2, quantity won't be improved
    const lazy = Math.round(this.random.next() * 5);

    if (this.gold >= town.stats.qualityUpgradePrice && lazy !== 1) {
      yield { town, stat: "quality" };
    }

    if (this.gold >= town.stats.quantityUpgradePrice && lazy !== 2) {
      yield { town, stat: "quantity" };
    }
  }
};

// Returns the position of a random empty cell next to the unit, or null if there aren't any
AI.prototype.chooseRandomTarget = function (unit) {
  const cells = getNeighbours(unit.position.row, unit.position.column);
  const getRandomIndex = () =>
    Math.round(this.random.next() * (cells.length - 1));

  // Randomly reorder posible directions array
  let nIterations = Math.round(this.random.next() * cells.length);
  let index1, index2;

  while (nIterations > 0) {
    while (index1 === index2) {
      index1 = getRandomIndex();
      index2 = getRandomIndex();
    }

    [cells[index1], cells[index2]] = [cells[index2], cells[index1]];
    nIterations--;
  }

  while (cells.length > 0) {
    const [cell] = cells.splice(getRandomIndex(), 1);

    if (this.board.isEmpty(cell)) {
      return cell;
    }
  }

  return null;
};

// WIP
// Move soldiers, first try to aproach neutral/human player towns, and then human player soldiers
AI.prototype.moveSoldierIA = function (unit) {
  var randomIndex = 0;
  var randomCell = "";
  var equals = true;
  var cell_aux = "";
  var i = 0;
  var initialCell = "";
  var finalCell = "";
  var target = "";
  var continueBool = true;

  var cell = unit.cell.replace("icon", "").split("");

  var iteration = [
    "#cell" + (parseInt(cell[0]) + 1) + "" + parseInt(cell[1]) + " a img",
    "#cell" + parseInt(cell[0]) + "" + (parseInt(cell[1]) + 1) + " a img",
    "#cell" + (parseInt(cell[0]) - 1) + "" + parseInt(cell[1]) + " a img",
    "#cell" + parseInt(cell[0]) + "" + (parseInt(cell[1]) - 1) + " a img",
  ];

  var iterationLength = iteration.length;
  var unitsLength = units.length;

  initialCell = unit.cell.replace("icon", "").split("");

  // First look for towns
  for (i = 0; i < unitsLength && movements > 0; i++) {
    continueBool = true;

    if (
      units[i].type === "Town" &&
      (units[i].player === "Neutral" || units[i].player === "Roman")
    ) {
      while (continueBool && unit.movements > 0) {
        target = units[i];
        finalCell = units[i].cell.replace("icon", "").split("");

        //It will try to position itself on the same column that the target; and after that, on the same row.
        if (initialCell[1] < finalCell[1]) {
          moveSoldier(unit, iteration[1]);
        }
        if (initialCell[1] < finalCell[1]) {
          moveSoldier(unit, iteration[4]);
        } else if (initialCell[0] < finalCell[0]) {
          moveSoldier(unit, iteration[0]);
        } else if (initialCell[0] > finalCell[0]) {
          moveSoldier(unit, iteration[2]);
        }

        // If our unit doesn't exist anymore o the town was already conquered, stop
        if (units[i].player === "Roman" || unit === undefined) {
          continueBool = false;
        }
      }
    }
  }

  // Then it searchs for human and neutral soldiers
  for (i = 0; i < unitsLength; i++) {
    continueBool = true;

    if (
      units[i].type === "Soldier" &&
      (units[i].player === "Neutral" || units[i].player === "Roman")
    ) {
      while (continueBool && unit.movements > 0) {
        target = units[i];
        finalCell = units[i].cell.replace("icon", "").split("");

        //Intentará posicionarse en la misma columna que el target, y luego en su misma fila
        if (initialCell[1] < finalCell[1]) {
          moveSoldier(unit, iteration[1]);
        }
        if (initialCell[1] < finalCell[1]) {
          moveSoldier(unit, iteration[4]);
        } else if (initialCell[0] < finalCell[0]) {
          moveSoldier(unit, iteration[0]);
        } else if (initialCell[0] > finalCell[0]) {
          f;
          moveSoldier(unit, iteration[2]);
        }

        // If our unit or human player unit doesn't exist anymore
        if (units[i] !== target || unit === undefined) {
          continueBool = false;
        }
      }
    }
  }
};
