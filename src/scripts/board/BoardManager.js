// TODO disengage all functionality related to html tags, wrap it so browser characteristics are hidden
export default function BoardManager(
  board,
  boardPainter,
  detailsPanelPainter,
  mapDesign,
  namesManager,
  iconTemplates,
  unitFactory
) {
  const STARTING_GOLD = 1;

  // Generates a map using the desing array as input
  this.generate = function (level, players) {
    const resetMapState = () => {
      players.human.setGold(STARTING_GOLD);
      players.human.reset();
      players.ai.reset();
      players.neutral.reset();
    };

    resetMapState();
    detailsPanelPainter.hide();
    board.reset();
    boardPainter.eraseMap();

    const designArray = mapDesign.blueprints[level];
    designArray.forEach((row, rowIndex) => {
      boardPainter.paintRow(rowIndex);

      row.split("").forEach((cell, columnIndex) => {
        this.generateCell(players, cell, rowIndex, columnIndex);
      });
    });
  };

  //TODO this function shall return players, to explicit that it modifies it
  //TODO maybe this function should go in another class, "Cell"
  this.generateCell = function (players, cell, rowIndex, columnIndex) {
    const id = rowIndex + "" + columnIndex + cell,
      imageRoute = "./src/images/board/",
      iconTagClosing = '.png"></img>',
      ground = "land/grass.png",
      position = { row: rowIndex, column: columnIndex };

    let display = "block",
      icon = '<img id="obstacle' + id + '" src="' + imageRoute,
      unit;

    const addUnit = (units, unit) => {
      units.push(unit);
      board.addUnit(unit);

      return unit;
    };

    const isObstacle = ["x", "I", "X", "D", "V"].includes(cell);
    if (isObstacle) {
      board.addObstacle(position);
    }

    //TODO use a map structure or similar to map character to function
    switch (cell) {
      case "x":
        icon += "land/mountain/single" + iconTagClosing;
        break;

      case "I":
        icon += "land/mountain/range/left" + iconTagClosing;
        break;

      case "X":
        icon += "land/mountain/range/middle" + iconTagClosing;
        break;

      case "D":
        icon += "land/mountain/range/right" + iconTagClosing;
        break;

      case "V":
        icon += "land/tree" + iconTagClosing;
        break;

      case "N":
        //TODO disengage units list management from icon choosing for cell painting
        unit = addUnit(
          players.neutral.units.towns,
          unitFactory.createTown("neutral", "Free Town", position)
        );
        icon = iconTemplates.getNeutralTown(unit);
        break;

      case "A":
        unit = addUnit(
          players.human.units.towns,
          unitFactory.createTown(
            "human",
            namesManager.getRandomName("town", "human"),
            position
          )
        );
        icon = iconTemplates.getHumanTown(unit);
        break;

      case "E":
        unit = addUnit(
          players.ai.units.towns,
          unitFactory.createTown(
            "ai",
            namesManager.getRandomName("town", "ai"),
            position
          )
        );
        icon = iconTemplates.getAITown(unit);
        break;

      case "n":
        unit = addUnit(
          players.neutral.units.mobs,
          unitFactory.createMob("neutral", "Wolf", position, {
            movements: 0,
            strength: 1,
          })
        );
        icon = iconTemplates.getNeutralMob(unit);
        break;

      case "a":
        unit = addUnit(
          players.human.units.mobs,
          unitFactory.createMob(
            "human",
            namesManager.getRandomName("mob", "human"),
            position,
            { movements: 2, strength: 1 }
          )
        );
        icon = iconTemplates.getHumanMob(unit);
        break;

      case "e":
        unit = addUnit(
          players.ai.units.mobs,
          unitFactory.createMob("ai", null, position, {
            movements: 1,
            strength: 1,
          })
        );
        icon = iconTemplates.getAIMob(unit);
        break;

      case " ":
      default:
        icon = "";
        display = "none";
        break;
    }

    boardPainter.paintCell(
      id,
      rowIndex,
      columnIndex,
      icon,
      imageRoute,
      ground,
      display
    );
  };
}
