import { levelStarted } from "../game/events.js";

const OBSTACLES = ["x", "I", "X", "D", "V"];

// Creates the units and the obstacles of a level from its design
export default function LevelLoader(
  board,
  mapDesign,
  namesManager,
  unitFactory
) {
  const createTown = (player, name, position) =>
    unitFactory.createTown(player, name, position);

  // What to create for each character of the design
  const creators = {
    N: (position) => createTown("neutral", "Free Town", position),
    A: (position) =>
      createTown(
        "human",
        namesManager.getRandomName("town", "human"),
        position
      ),
    E: (position) =>
      createTown("ai", namesManager.getRandomName("town", "ai"), position),
    n: (position) =>
      unitFactory.createMob("neutral", "Wolf", position, {
        movements: 0,
        strength: 1,
      }),
    a: (position) =>
      unitFactory.createMob(
        "human",
        namesManager.getRandomName("mob", "human"),
        position,
        { movements: 2, strength: 1 }
      ),
    e: (position) =>
      unitFactory.createMob("ai", null, position, {
        movements: 1,
        strength: 1,
      }),
  };

  // Resets the board and the players, and starts the level. Returns the events of what happened
  this.load = (level, players) => {
    Object.values(players).forEach((player) => player.reset());
    board.reset();

    const design = mapDesign.blueprints[level];
    design.forEach((cells, row) =>
      cells
        .split("")
        .forEach((cell, column) =>
          this.loadCell(players, cell, { row, column })
        )
    );

    const units = Object.values(players).flatMap(({ units }) => [
      ...units.towns,
      ...units.mobs,
    ]);

    return [levelStarted(design, units, players.human.gold)];
  };

  this.loadCell = (players, cell, position) => {
    if (OBSTACLES.includes(cell)) {
      board.addObstacle(position);
    } else if (creators[cell]) {
      const unit = creators[cell](position);
      const { towns, mobs } = players[unit.player].units;

      (unit.typeTag === "Town" ? towns : mobs).push(unit);
      board.addUnit(unit);
    }
  };
}
