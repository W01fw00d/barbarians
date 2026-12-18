//TODO refactor, change its name or even remove this class, its merely a mapping between Units and their Painter
export default function InfoLayer(painter) {
  // Shows data about the unit, and the buttons of the actions that the player can do with it
  this.showUnit = function ({ player, typeTag, ...unit }) {
    const isTown = typeTag === "Town";

    switch (player) {
      case "human":
        isTown
          ? painter.showHumanTownPanel(unit.name, unit.stats)
          : painter.showHumanSoldierPanel(
              unit.name,
              unit.strength,
              unit.movements
            );
        break;

      case "ai":
        isTown
          ? painter.showAITownPanel(unit.name)
          : painter.showAISoldierPanel(unit.name, unit.strength);
        break;

      case "neutral":
        isTown
          ? painter.showNeutralTownPanel(unit.name)
          : painter.showNeutralSoldierPanel(unit.name);
        break;
    }
  };
}
