// Connects what the player does with the game: keeps the selection, runs the commands, and shows what happened
export default function GameController(
  players,
  levelLoader,
  commandRunner,
  levelManager,
  presenter,
  detailsPanelPainter,
  optionsPanel,
  topBar
) {
  let currentLevel;
  // While a turn is being shown, the state of the game is already the one at the end of the turn
  let isInputBlocked = false;

  this.startLevel = (level) => {
    currentLevel = level;
    presenter.present(levelLoader.load(level, players));
    this.clearSelection();
  };

  this.clearSelection = () => {
    this.selection = {
      // The unit on the details panel, which its buttons upgrade or destroy
      shownUnit: null,
      // The soldier that moves when a cell is clicked. The player can look at other units before moving it
      movingSoldier: null,
    };
    detailsPanelPainter.hide();
  };

  this.selectUnit = (unit) => {
    if (isInputBlocked) {
      return;
    }

    optionsPanel.close();
    detailsPanelPainter.showUnit(unit);

    this.selection.shownUnit = unit;
    if (unit.player === "human" && unit.movements > 0) {
      this.selection.movingSoldier = unit;
    }
  };

  // The only way for the player to change the state of the game
  this.dispatch = (command) => {
    if (isInputBlocked) {
      return;
    }

    switch (command.type) {
      case "RESET_LEVEL":
        this.startLevel(currentLevel);
        break;

      case "END_TURN":
        playTurn(commandRunner.run(command));
        break;

      default: {
        const events = commandRunner.run(command);
        presenter.present(events);

        // Upgrades and rejected moves can't end the level, and keep the selection
        if (events.some(({ type }) => /^UNIT_(MOVED|DIED)$/.test(type))) {
          finishAction();
        }
      }
    }
  };

  const playTurn = (events) => {
    isInputBlocked = true;
    topBar.showAITurn();
    optionsPanel.close();
    this.clearSelection();

    presenter.play(events).then(finishAction);
  };

  // Goes to the next level, or repeats this one, if it has ended. Then the player can continue
  const finishAction = () => {
    isInputBlocked = true;

    levelManager.checkEndOfLevelCondition(
      currentLevel,
      players,
      (nextLevel) => {
        if (nextLevel) {
          this.startLevel(nextLevel);
        }

        this.clearSelection();
        topBar.showHumanTurn();
        isInputBlocked = false;
      }
    );
  };

  this.clearSelection();
}
