// Shows on the browser the events returned by the game rules (see game/events.js)
export default function Presenter(
  boardPainter,
  detailsPanelPainter,
  iconTemplates,
  soundManager,
  browserUtils
) {
  const getIcon = (unit) => {
    switch (unit.player) {
      case "human":
        return unit.movements > 0
          ? iconTemplates.getHumanMob(unit)
          : iconTemplates.getUsedHumanMob(unit);

      case "ai":
        return iconTemplates.getAIMob(unit);

      default:
        return iconTemplates.getNeutralMob(unit);
    }
  };

  const paintUnit = ({ unit }) =>
    boardPainter.paint(unit.position, getIcon(unit));

  const handlers = {
    UNIT_SPAWNED: paintUnit,
    UNIT_UPDATED: paintUnit,

    UNIT_MOVED: ({ unit, from }) => {
      boardPainter.clearCell(from);
      paintUnit({ unit });
    },

    MOVE_REJECTED: ({ player }) => {
      if (player === "human") {
        browserUtils.showMessage("Invalid movement");
      }
    },

    UNIT_DIED: ({ unit, killer }) => {
      boardPainter.clearCell(unit.position);

      if (killer) {
        soundManager.narrate().dead(killer, unit);
      }
    },

    TOWN_CAPTURED: ({ previousTown, town, conqueror }) => {
      const { quantity, quality } = town.stats;

      soundManager.narrate().conquered(conqueror, previousTown, town.name);
      boardPainter.repaintTown(
        town,
        town.player === "human"
          ? `. quantity: [${quantity}]. quality: [${quality}]`
          : ""
      );
    },

    TOWN_UPGRADED: ({ town }) => {
      const { quantity, quality } = town.stats;
      const isHuman = town.player === "human";

      if (isHuman) {
        detailsPanelPainter.updateTownStats(town.stats);
      }
      boardPainter.repaintTown(
        town,
        isHuman ? ` 👥 Quantity: [${quantity}], 💪 Quality: [${quality}]` : ""
      );
    },

    SOLDIER_UPGRADED: ({ unit }) => {
      detailsPanelPainter.updateStrength(unit.strength);
      boardPainter.repaintMob(
        unit,
        ` | 🦶 Moves: [${unit.movements}] | 💪 Strength: [${unit.strength}]`
      );
    },

    UPGRADE_REJECTED: ({ player }) => {
      if (player === "human") {
        browserUtils.showMessage("You don't have enough 💰!");
      }
    },

    GOLD_CHANGED: ({ player, gold }) => {
      if (player === "human") {
        detailsPanelPainter.showGold(gold);
      }
    },
  };

  this.present = (events) =>
    events.forEach((event) => handlers[event.type](event));
}
