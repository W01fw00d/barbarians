import getNeighbours from "../board/getNeighbours.js";
import { goldChanged, unitSpawned, unitUpdated } from "./events.js";

export default function TurnManager(
  encounter,
  levelManager,
  namesManager,
  board,
  boardPainter,
  presenter,
  animationManager,
  unitFactory
) {
  this.encounter = encounter;
  this.levelManager = levelManager;
  this.namesManager = namesManager;
  this.board = board;
  // Only for highlighting units: everything else is shown through the presenter
  this.boardPainter = boardPainter;
  this.presenter = presenter;
  this.animationManager = animationManager;
  this.unitFactory = unitFactory;
}

// Iterates through towns array and, if possible, generate soldiers equals to the quantity variable; with strength equals to quality variable
TurnManager.prototype.generateSoldiers = function (player, players, callback) {
  let quantity,
    movements,
    randomName,
    towns = player.units.towns,
    mobs = player.units.mobs;

  let index = 0;

  const spawnMobsFromTown = (town) => {
    quantity = town.stats.quantity;

    const { row, column } = town.position;

    getNeighbours(row, column).some((position) => {
      if (this.board.isEmpty(position)) {
        if (player.name === "human") {
          movements = 2;

          randomName = this.namesManager.getRandomName("mob", player.name);
        } else if (player.name === "ai") {
          movements = 1;
        }

        const mob = this.unitFactory.createMob(
          player.name,
          randomName,
          position,
          { movements, strength: town.stats.quality }
        );
        mobs.push(mob);
        this.board.addUnit(mob);

        // Resolve possible encounters when this unit appears besides other enemy unit
        this.presenter.present([
          unitSpawned(mob),
          ...this.encounter.check(mob, players),
        ]);

        quantity--;
        // Stop when there's no more quantity
        return quantity <= 0;
      }
    });

    index++;
    if (index < towns.length) {
      const town = towns[index];
      this.animationManager.enableAnimations &&
        this.boardPainter.selectUnit(town);

      this.animationManager.sleepHalfStep().then(() => {
        spawnMobsFromTown(town);
        this.animationManager.enableAnimations &&
          this.boardPainter.unselectUnit(town);
      });
    } else {
      callback();
    }
  };

  if (towns.length > 0) {
    const town = towns[index];
    this.animationManager.enableAnimations &&
      this.boardPainter.selectUnit(town);

    this.animationManager.sleepHalfStep().then(() => {
      spawnMobsFromTown(towns[index]);
      this.animationManager.enableAnimations &&
        this.boardPainter.unselectUnit(town);
    });
  } else {
    callback();
  }
};

// End current player turn, and provides 3 gold to each player
TurnManager.prototype.endTurn = function (
  currentMapLevel,
  players,
  startHumanTurn
) {
  const endAITurn = () => {
    const prepareNextHumanTurn = () => {
      players.human.gold += 3;
      players.ai.gold += 3;
      this.presenter.present([
        goldChanged(players.human),
        goldChanged(players.ai),
      ]);

      players.ai.units.mobs.forEach((mob) => {
        this.presenter.present(this.encounter.check(mob, players));
      });

      players.human.units.mobs.forEach((mob) => {
        this.presenter.present(this.encounter.check(mob, players));

        // It could have been killed on that encounter
        if (!this.board.hasUnit(mob)) {
          return;
        }

        mob.movements = mob.totalMovements;

        this.presenter.present([unitUpdated(mob)]);
      });

      this.levelManager.checkEndOfLevelCondition(
        currentMapLevel,
        players,
        startHumanTurn
      );
    };

    this.generateSoldiers(players.ai, players, prepareNextHumanTurn);
  };

  const checkEncounter = (mob) => {
    this.presenter.present(this.encounter.check(mob, players));
    mob.movements = mob.totalMovements;
  };

  this.generateSoldiers(players.human, players, () => {
    players.ai.performTurn(endAITurn, checkEncounter);
  });
};
