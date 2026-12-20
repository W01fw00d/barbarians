import { getNeighbours } from "../board/boardUtils.js";
import { goldChanged, townCaptured, unitDied, unitUpdated } from "./events.js";

//TODO EncounterManager
export default function Encounter(namesManager, board, random) {
  const removeUnit = (unit, players) => {
    board.removeUnit(unit);

    const units = players[unit.player].units.mobs;
    units.splice(units.indexOf(unit), 1);
  };

  // Used when the player decides to destroy their own soldier. Returns the events of what happened
  this.destroyUnit = function (unit, players) {
    removeUnit(unit, players);

    return [unitDied(unit)];
  };

  // Calculate the encounter result between a soldier and a soldier, or a soldier and a town. Returns the events of what happened
  this.check = function (unit, players) {
    const events = [];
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

        removeUnit(combatResults.loser, players);
        events.push(unitDied(combatResults.loser, combatResults.winner));

        // Loot for killing soldiers
        if (
          combatResults.winner.player === "human" &&
          combatResults.loser.player === "ai"
        ) {
          players.human.gold++;
          events.push(goldChanged(players.human));
        } else if (
          combatResults.winner.player === "ai" &&
          combatResults.loser.player === "human"
        ) {
          players.ai.gold++;
          events.push(goldChanged(players.ai));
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

          const previousTown = { ...conqueredUnit };
          conqueredUnit.player = unit.player;
          conqueredUnit.factionTag = unit.factionTag;
          conqueredUnit.name = namesManager.getRandomName("town", unit.player);
          events.push(townCaptured(previousTown, conqueredUnit, unit));

          // Update units lists
          players[unit.player].units.towns.push(conqueredUnit);
          previousOwner.units.towns = previousOwner.units.towns.filter(
            (town) => town !== conqueredUnit
          );
        }
      }

      updateMovements(unit, combatResults.winner);
      events.push(unitUpdated(unit));
    }

    return events;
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

  // Human soldiers can't keep moving in this turn after they fight or capture a town
  var updateMovements = function (unit, winner) {
    if (unit.player === "ai") {
      unit.movements = 1;
    } else if (winner === unit) {
      unit.movements = 0;
    }
  };
}
