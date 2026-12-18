const ONE_SECOND = 1000;

// How long to wait after showing an event, when a whole turn is played
const getDelay = ({ type, unit }) => {
  switch (type) {
    case "AI_TURN_STARTED":
      return ONE_SECOND * 2;

    case "UNIT_ACTION_STARTED":
      return ONE_SECOND;

    case "UNIT_ACTION_ENDED":
      return unit.typeTag === "Town" ? 0 : ONE_SECOND;

    default:
      return 0;
  }
};

const sleep = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

// Shows on the browser the events returned by the game rules (see game/events.js)
export default function Presenter(
  boardPainter,
  detailsPanelPainter,
  iconTemplates,
  soundManager,
  browserUtils,
  enableAnimations
) {
  this.enableAnimations = enableAnimations;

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

    AI_TURN_STARTED: () => {},

    UNIT_ACTION_STARTED: ({ unit }) => {
      if (this.enableAnimations) {
        boardPainter.selectUnit(unit);
      }
    },

    UNIT_ACTION_ENDED: ({ unit }) => boardPainter.unselectUnit(unit),
  };

  // Shows the events immediately
  this.present = (events) =>
    events.forEach((event) => handlers[event.type](event));

  // Shows the events of a whole turn one by one, with delays so the player can follow them.
  // The returned promise is resolved when everything has been shown
  this.play = async (events) => {
    for (const event of events) {
      this.present([event]);

      const delay = this.enableAnimations ? getDelay(event) : 0;
      if (delay > 0) {
        await sleep(delay);
      }
    }
  };
}
