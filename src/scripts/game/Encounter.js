import getNeighbours from "../board/getNeighbours.js";

//TODO EncounterManager
export default function Encounter(
  iconTemplates,
  namesManager,
  soundManager,
  board,
  boardPainter,
  random
) {
  //TODO this class doesnt seem to be the correct place for this functionality
  //TODO improving the strenght of a unit should remove its left movements
  this.improveUnitStrength = function (unit, players) {
    players.human.upgradeMode(unit, "improve_strength");
  };

  //TODO refactor this, currently is being used by this Encounter and by the destroy button too
  this.destroyUnit = function (unit, players) {
    board.removeUnit(unit);
    boardPainter.clearCell(unit.position);

    const units = players[unit.player].units.mobs;
    units.splice(units.indexOf(unit), 1);
  };

  // Calculate the encounter result between a soldier and a soldier, or a soldier and a town; return true if unit wins.
  this.check = function (unit, players) {
    const { row, column } = unit.position;
    const neighbours = getNeighbours(row, column);
    const isEnemy = (neighbour) =>
      neighbour && neighbour.player !== unit.player;

    let combatResults = {
      winner: null,
      loser: null,
    };

    // Look for fights with other soldiers next to itself
    for (const cell of neighbours) {
      const adversary = board.getUnit(cell);

      if (isEnemy(adversary) && !isTown(adversary)) {
        combatResults = compareStrengths(unit, adversary);

        this.destroyUnit(combatResults.loser, players);
        soundManager.narrate().dead(combatResults.winner, combatResults.loser);

        // Loot for killing soldiers
        if (
          combatResults.winner.player === "human" &&
          combatResults.loser.player === "ai"
        ) {
          players.human.setGold(players.human.gold + 1);
        } else if (
          combatResults.winner.player === "ai" &&
          combatResults.loser.player === "human"
        ) {
          players.ai.setGold(players.ai.gold + 1);
        }

        // If not dead yet, keep looking for fights
        if (combatResults.loser === unit) {
          break;
        }
      }
    }

    // If unit is still alive, it can conquest towns
    if (combatResults.loser !== unit) {
      // A soldier conquest all nearby towns
      for (const cell of neighbours) {
        const conqueredUnit = board.getUnit(cell);

        if (isEnemy(conqueredUnit) && isTown(conqueredUnit)) {
          const previousOwner = players[conqueredUnit.player];
          combatResults.winner = unit;

          const newName = namesManager.getRandomName("town", unit.player);
          soundManager.narrate().conquered(unit, conqueredUnit, newName);
          conqueredUnit.player = unit.player;
          conqueredUnit.factionTag = unit.factionTag;
          conqueredUnit.name = newName;

          if (unit.player === "human") {
            updateConqueredRomanTown(conqueredUnit);
          } else if (unit.player === "ai") {
            updateConqueredBarbarianTown(conqueredUnit);
          }

          // Update units lists
          players[unit.player].units.towns.push(conqueredUnit);
          previousOwner.units.towns = previousOwner.units.towns.filter(
            (town) => town !== conqueredUnit
          );
        }
      }

      changeIcon(unit, combatResults.winner);
    }
  };

  var isTown = (unit) => unit.typeTag === "Town";

  var compareStrengths = function (unit, adversary) {
    let results = {
      winner: null,
      loser: null,
    };

    // 100% win
    if (unit.strength > adversary.strength + 1) {
      results.winner = unit;
      results.loser = adversary;
    } else if (unit.strength + 1 < adversary.strength) {
      results.winner = adversary;
      results.loser = unit;

      // Random winner (50%)
    } else if (unit.strength === adversary.strength) {
      if (Math.round(random.next() * 1) === 1) {
        results.winner = unit;
        results.loser = adversary;
      } else {
        results.winner = adversary;
        results.loser = unit;
      }

      // 25%
    } else if (unit.strength + 1 === adversary.strength) {
      if (Math.round(random.next() * 3) === 0) {
        results.winner = unit;
        results.loser = adversary;
      } else {
        results.winner = adversary;
        results.loser = unit;
      }
    } else if (unit.strength === adversary.strength + 1) {
      if (Math.round(random.next() * 3) !== 0) {
        results.winner = unit;
        results.loser = adversary;
      } else {
        results.winner = adversary;
        results.loser = unit;
      }
    }

    return results;
  };

  var updateConqueredRomanTown = function (conqueredUnit) {
    //TODO only extraTitle setting is different from BarbarianTown function
    const extraTitle = `. quantity: [${conqueredUnit.stats.quantity}]. quality: [${conqueredUnit.stats.quality}]`;
    boardPainter.repaintTown(conqueredUnit, extraTitle);
  };

  var updateConqueredBarbarianTown = function (conqueredUnit) {
    boardPainter.repaintTown(conqueredUnit, "");
  };

  var changeIcon = function (unit, winner) {
    let html;

    //    unit.movements = (result !== 'none') ? 0 : unit.movements - movement;

    switch (unit.player) {
      case "human":
        if (unit.movements > 0 && winner !== unit) {
          html = iconTemplates.getHumanMob(unit);
        } else {
          unit.movements = 0;
          html = iconTemplates.getUsedHumanMob(unit);
        }
        break;

      case "ai":
        unit.movements = 1;

        html = iconTemplates.getAIMob(unit);

        break;

      default:
        html = "";
    }

    boardPainter.paint(unit.position, html);
  };
}
