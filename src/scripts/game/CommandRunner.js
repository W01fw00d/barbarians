// Applies the commands of the human player to the state of the game, and returns the events of what happened
export default function CommandRunner(players, encounter, turnManager) {
  const { human } = players;

  const runners = {
    MOVE: ({ unit, to }) => {
      const events = human.moveSoldier(unit, to);
      const isMoved = events.some(({ type }) => type === "UNIT_MOVED");

      return isMoved ? [...events, ...encounter.check(unit, players)] : events;
    },

    UPGRADE: ({ unit, stat }) =>
      stat === "strength"
        ? human.upgradeSoldier(unit)
        : human.upgradeTown(unit, stat),

    DESTROY_UNIT: ({ unit }) => encounter.destroyUnit(unit, players),

    END_TURN: () => turnManager.endTurn(players),
  };

  this.run = (command) => runners[command.type](command);
}
