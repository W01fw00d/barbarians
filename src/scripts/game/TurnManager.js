import getCoordinates from "../board/getCoordinates.js";
import getNeighbours from "../board/getNeighbours.js";

export default function TurnManager(
  encounter,
  levelManager,
  namesManager,
  iconTemplates,
  board,
  boardPainter,
  animationManager
) {
  this.encounter = encounter;
  this.levelManager = levelManager;
  this.namesManager = namesManager;
  this.iconTemplates = iconTemplates;
  this.board = board;
  this.boardPainter = boardPainter;
  this.animationManager = animationManager;
}

// Iterates through towns array and, if possible, generate soldiers equals to the quantity variable; with strength equals to quality variable
TurnManager.prototype.generateSoldiers = function (player, players, callback) {
  let quantity,
    quality,
    annotation,
    movements,
    image,
    html,
    mobTemplate,
    typeTag,
    factionTag,
    randomName,
    towns = player.units.towns,
    mobs = player.units.mobs;

  let index = 0;

  const spawnMobsFromTown = (town) => {
    quantity = town.stats.quantity;
    quality = town.stats.quality;

    const { row: townRow, column: townColumn } = getCoordinates(town.cell);

    getNeighbours(townRow, townColumn).some((cell) => {
      if (this.board.isEmpty(cell)) {
        const { row, column } = cell;

        if (player.name === "human") {
          annotation = "a";
          movements = 2;
          typeTag = "Soldier";
          factionTag = "Roman";
          mobTemplate = this.iconTemplates.getHumanMob;

          randomName = this.namesManager.getRandomName("mob", player.name);
        } else if (player.name === "ai") {
          annotation = "e";
          movements = 1;
          typeTag = "Soldier";
          factionTag = "Barbarian";
          mobTemplate = this.iconTemplates.getAIMob;
        }

        const id = `icon${row}${column}${annotation}`;

        this.boardPainter.paint(
          `#cell${row}${column}`,
          mobTemplate.apply(this.iconTemplates, [
            id,
            randomName,
            movements,
            town.stats.quality,
          ])
        );

        const mob = {
          cell: id,
          player: player.name,
          name: randomName,
          movements: movements,
          totalMovements: movements,
          strength: quality,
          typeTag: typeTag,
          factionTag: factionTag,
        };
        mobs.push(mob);
        this.board.addUnit(mob);

        // Resolve possible encounters when this unit appears besides other enemy unit
        this.encounter.check(mob, players);

        quantity--;
        // Stop when there's no more quantity
        return quantity <= 0;
      }
    });

    index++;
    if (index < towns.length) {
      const town = towns[index];
      this.animationManager.enableAnimations &&
        this.boardPainter.selectCell(town.cell, town.factionTag);

      this.animationManager.sleepHalfStep().then(() => {
        spawnMobsFromTown(town);
        this.animationManager.enableAnimations &&
          this.boardPainter.unselectCell(town.cell);
      });
    } else {
      callback();
    }
  };

  if (towns.length > 0) {
    const town = towns[index];
    this.animationManager.enableAnimations &&
      this.boardPainter.selectCell(town.cell, town.factionTag);

    this.animationManager.sleepHalfStep().then(() => {
      spawnMobsFromTown(towns[index]);
      this.animationManager.enableAnimations &&
        this.boardPainter.unselectCell(town.cell);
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
    let id;

    const prepareNextHumanTurn = () => {
      players.human.setGold(players.human.gold + 3);
      players.ai.gold += 3;

      players.ai.units.mobs.forEach((mob) => {
        this.encounter.check(mob, players);
      });

      players.human.units.mobs.forEach((mob) => {
        this.encounter.check(mob, players);

        // It could have been killed on that encounter
        if (!this.board.hasUnit(mob)) {
          return;
        }

        mob.movements = mob.totalMovements;

        id = mob.cell.replace("icon", "");

        // If it's a Roman Soldier, colour it in order to indicate that it can move again
        const humanMob = this.iconTemplates.getHumanMob(
          id,
          mob.name,
          mob.movements,
          mob.strength
        );
        this.boardPainter.paint(`#cell${id[0]}${id[1]}`, humanMob);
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
    this.encounter.check(mob, players);
    mob.movements = mob.totalMovements;
  };

  this.generateSoldiers(players.human, players, () => {
    players.ai.performTurn(endAITurn, checkEncounter);
  });
};
