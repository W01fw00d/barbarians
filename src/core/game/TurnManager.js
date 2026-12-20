import { getNeighbours } from "../board/boardUtils.js";
import {
  aiTurnStarted,
  goldChanged,
  unitActionStarted,
  unitActionEnded,
  unitSpawned,
  unitUpdated,
} from "./events.js";

const GOLD_PER_TURN = 3;
const MOVEMENTS = { human: 2, ai: 1 };

// Resolves turns immediately, and returns the events of what happened. The Presenter decides how long it takes to show them
export default function TurnManager(
  encounter,
  namesManager,
  board,
  unitFactory
) {
  // Creates soldiers on the empty cells next to a town: as many as its quantity, and with its quality as strength
  const produceSoldiers = (town, player, players) => {
    const { row, column } = town.position;
    const { quantity, quality } = town.stats;
    const emptyCells = getNeighbours(row, column).filter(board.isEmpty);

    return emptyCells.slice(0, quantity).flatMap((position) => {
      const name =
        player.name === "human"
          ? namesManager.getRandomName("mob", player.name)
          : null;
      const mob = unitFactory.createMob(player.name, name, position, {
        movements: MOVEMENTS[player.name],
        strength: quality,
      });
      player.units.mobs.push(mob);
      board.addUnit(mob);

      // Resolve possible encounters when this unit appears besides other enemy unit
      return [unitSpawned(mob), ...encounter.check(mob, players)];
    });
  };

  const produceAllSoldiers = (player, players) => {
    const events = [];

    // The new soldiers can capture other towns, which are added to this list and also produce soldiers in this turn
    for (const town of player.units.towns) {
      events.push(
        unitActionStarted(town),
        ...produceSoldiers(town, player, players),
        unitActionEnded(town)
      );
    }

    return events;
  };

  const moveAISoldiers = (players) => {
    const events = [aiTurnStarted()];

    for (const { unit, to } of players.ai.chooseMoves()) {
      events.push(
        unitActionStarted(unit),
        ...(to ? players.ai.moveSoldier(unit, to) : []),
        ...encounter.check(unit, players)
      );
      unit.movements = unit.totalMovements;
      events.push(unitActionEnded(unit));
    }

    return events;
  };

  const upgradeAITowns = ({ ai }) => {
    const events = [];

    for (const { town, stat } of ai.chooseUpgrades()) {
      events.push(...ai.upgradeTown(town, stat));
    }

    return events;
  };

  const giveGold = ({ human, ai }) =>
    [human, ai].map((player) => {
      player.gold += GOLD_PER_TURN;

      return goldChanged(player);
    });

  const prepareNextTurn = (players) => {
    const events = [];

    // The lists are copied, because the units that die are removed from the original ones
    [...players.ai.units.mobs].forEach((mob) => {
      events.push(...encounter.check(mob, players));
    });

    [...players.human.units.mobs].forEach((mob) => {
      // It could have been killed by other unit
      if (!board.hasUnit(mob)) {
        return;
      }

      events.push(...encounter.check(mob, players));

      // It could have been killed on that encounter
      if (board.hasUnit(mob)) {
        mob.movements = mob.totalMovements;
        events.push(unitUpdated(mob));
      }
    });

    return events;
  };

  // Ends the turn of the human, and plays the one of the AI
  this.endTurn = (players) =>
    [
      () => produceAllSoldiers(players.human, players),
      () => moveAISoldiers(players),
      () => upgradeAITowns(players),
      () => produceAllSoldiers(players.ai, players),
      () => giveGold(players),
      () => prepareNextTurn(players),
    ].flatMap((playPhase) => playPhase());
}
