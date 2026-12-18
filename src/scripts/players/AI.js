import getNeighbours from "../board/getNeighbours.js";
import Player from "./Player.js";

export default function AI(
  board,
  boardPainter,
  presenter,
  animationManager,
  random
) {
  Player.call(this, board);
  // Only for highlighting units: everything else is shown through the presenter
  this.boardPainter = boardPainter;
  this.presenter = presenter;
  this.animationManager = animationManager;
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

// Performs the AI enemy turn: it behaves quite randomly for now
AI.prototype.performTurn = function (endAITurn, checkEncounter) {
  const improveTowns = () => {
    // Randomly reorder towns array
    this.shuffle(this.units.towns).forEach((town) => {
      // If random number is 1, quality won't be improved; if it's 2, quantity won't be improved
      const lazy = Math.round(this.random.next() * 5);
      const stats = town.stats;

      if (this.gold >= stats.qualityUpgradePrice && lazy !== 1) {
        this.presenter.present(this.upgradeTown(town, "quality"));
      }

      if (this.gold >= stats.quantityUpgradePrice && lazy !== 2) {
        this.presenter.present(this.upgradeTown(town, "quantity"));
      }
    });
  };

  let lazy;
  let activeSoldiers = [];
  this.units.mobs.forEach((mob) => {
    lazy = Math.round(this.random.next() * 5);

    if (lazy != 1) {
      activeSoldiers.push(mob);
    }
  });

  let currentSoldier;
  const performNextMovement = () => {
    this.animationManager.sleepOneStep().then(() => {
      currentSoldier = activeSoldiers.pop();
      if (currentSoldier) {
        this.animationManager.enableAnimations &&
          this.boardPainter.selectUnit(currentSoldier);

        this.animationManager.sleepHalfStep().then(() => {
          this.presenter.present(this.moveSoldierRandom(currentSoldier));
          checkEncounter(currentSoldier);
        });
      }

      if (activeSoldiers.length > 0) {
        performNextMovement();
      } else {
        this.animationManager.sleepOneStep().then(() => {
          improveTowns();
          endAITurn();
        });
      }
    });
  };

  performNextMovement();
};

// Move enemy soldiers randomly. Returns the events of what happened
AI.prototype.moveSoldierRandom = function (unit) {
  let movements = unit.movements,
    equals = true,
    iteration = getNeighbours(unit.position.row, unit.position.column),
    randomIndex,
    randomCell,
    randomCell1,
    randomCell2,
    nIterations,
    cell_aux,
    iterationLength,
    events = [];

  iterationLength = iteration.length;

  // Randomly reorder posible directions array
  nIterations = Math.round(this.random.next() * iterationLength);

  while (nIterations > 0) {
    while (equals) {
      equals = false;
      randomCell1 = Math.abs(
        Math.round(this.random.next() * (iteration.length - 1))
      );
      randomCell2 = Math.abs(
        Math.round(this.random.next() * (iteration.length - 1))
      );

      if (randomCell1 == randomCell2) {
        equals = true;
      }
    }

    cell_aux = iteration[randomCell1];
    iteration[randomCell1] = iteration[randomCell2];
    iteration[randomCell2] = cell_aux;

    nIterations--;
  }

  while (unit.movements === movements && iteration.length > 0) {
    randomIndex = Math.abs(
      Math.round(this.random.next() * (iteration.length - 1))
    );
    randomCell = iteration[randomIndex];

    events = this.moveSoldier(unit, randomCell);

    iteration.splice(randomIndex, 1);
  }

  return events;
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
