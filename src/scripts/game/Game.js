import Board from "../board/Board.js";
import BoardManager from "../board/BoardManager.js";
import LevelManager from "../board/LevelManager.js";
import MapDesign from "../board/MapDesign.js";
import BoardPainter from "../browser/BoardPainter.js";
import BrowserUtils from "../browser/BrowserUtils.js";
import DetailsPanelPainter from "../browser/DetailsPanelPainter.js";
import InputHandler from "../browser/InputHandler.js";
import OptionsPanel from "../browser/OptionsPanel.js";
import Presenter from "../browser/Presenter.js";
import TopBar from "../browser/TopBar.js";
import CommandRunner from "./CommandRunner.js";
import Encounter from "./Encounter.js";
import InfoLayer from "./InfoLayer.js";
import Random from "./Random.js";
import SoundManager from "./SoundManager.js";
import TurnManager from "./TurnManager.js";
import AI from "../players/AI.js";
import Human from "../players/Human.js";
import Neutral from "../players/Neutral.js";
import IconTemplates from "../units/IconTemplates.js";
import NamesManager from "../units/NamesManager.js";
import UnitFactory from "../units/UnitFactory.js";

// TODO: this file does too many things, extract sub-modules
export default function Game(
  startingMapLevel,
  muteNarration,
  enableAnimations,
  enableModals,
  seed
) {
  //TODO why define vars on this?
  this.random = new Random(seed);
  this.unitFactory = new UnitFactory();
  this.browserUtils = new BrowserUtils(enableModals);
  this.iconTemplates = new IconTemplates();
  this.boardPainter = new BoardPainter(this.iconTemplates);
  this.detailsPanelPainter = new DetailsPanelPainter();
  this.mapDesign = new MapDesign();
  this.namesManager = new NamesManager(this.random);
  this.soundManager = new SoundManager(muteNarration);
  this.presenter = new Presenter(
    this.boardPainter,
    this.detailsPanelPainter,
    this.iconTemplates,
    this.soundManager,
    this.browserUtils,
    enableAnimations
  );
  this.topBar = new TopBar();
  this.optionsPanel = new OptionsPanel(
    this.detailsPanelPainter,
    this.presenter,
    this.soundManager,
    this.browserUtils
  );
  this.board = new Board();
  this.boardManager = new BoardManager(
    this.board,
    this.boardPainter,
    this.detailsPanelPainter,
    this.mapDesign,
    this.namesManager,
    this.iconTemplates,
    this.unitFactory
  );
  this.infoLayer = new InfoLayer(this.detailsPanelPainter);
  this.encounter = new Encounter(this.namesManager, this.board, this.random);
  this.levelManager = new LevelManager(
    this.browserUtils,
    this.mapDesign,
    this.soundManager,
    startingMapLevel
  );
  this.turnManager = new TurnManager(
    this.encounter,
    this.namesManager,
    this.board,
    this.unitFactory
  );

  this.players = {
    human: new Human(this.board),
    ai: new AI(this.board, this.random),
    neutral: new Neutral(),
  };

  this.commandRunner = new CommandRunner(
    this.players,
    this.encounter,
    this.turnManager
  );

  // While a turn is being shown, the state of the game is already the one at the end of the turn
  this.isInputBlocked = false;

  this.startLevel(startingMapLevel);
  new InputHandler(this, this.board);

  // TODO: finish implementation of this fn
  /////////randomMapGenerator(x, A, E, N, a, e, n)///////
  //randomMapGenerator(10, 2, 2, 3, 5, 5, 5);
  //mapGenerator(randomMapGenerator(10, 2, 2, 3, 2, 3, 2)); // <= 64
}

Game.prototype.startLevel = function (level) {
  this.currentMapLevel = level;
  this.boardManager.generate(level, this.players);
  this.clearSelection();
};

Game.prototype.clearSelection = function () {
  this.selection = {
    // The unit on the details panel, which its buttons upgrade or destroy
    shownUnit: null,
    // The soldier that moves when a cell is clicked. The player can look at other units before moving it
    movingSoldier: null,
  };
  this.detailsPanelPainter.hide();
};

Game.prototype.selectUnit = function (unit) {
  if (this.isInputBlocked) {
    return;
  }

  this.optionsPanel.close();
  this.infoLayer.showUnit(unit);

  this.selection.shownUnit = unit;
  if (unit.player === "human" && unit.movements > 0) {
    this.selection.movingSoldier = unit;
  }
};

// The only way for the player to change the state of the game
Game.prototype.dispatch = function (command) {
  if (this.isInputBlocked) {
    return;
  }

  switch (command.type) {
    case "RESET_LEVEL":
      this.startLevel(this.currentMapLevel);
      break;

    case "END_TURN":
      this.playTurn(this.commandRunner.run(command));
      break;

    default: {
      const events = this.commandRunner.run(command);
      this.presenter.present(events);

      // Upgrades and rejected moves can't end the level, and keep the selection
      if (events.some(({ type }) => /^UNIT_(MOVED|DIED)$/.test(type))) {
        this.finishAction();
      }
    }
  }
};

Game.prototype.playTurn = function (events) {
  this.isInputBlocked = true;
  this.topBar.showAITurn();
  this.optionsPanel.close();
  this.clearSelection();

  this.presenter.play(events).then(() => this.finishAction());
};

// Goes to the next level, or repeats this one, if it has ended. Then the player can continue
Game.prototype.finishAction = function () {
  this.isInputBlocked = true;

  this.levelManager.checkEndOfLevelCondition(
    this.currentMapLevel,
    this.players,
    (newMapLevel) => {
      if (newMapLevel) {
        this.startLevel(newMapLevel);
      }

      this.clearSelection();
      this.topBar.showHumanTurn();
      this.isInputBlocked = false;
    }
  );
};
