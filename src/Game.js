import Board from "./core/board/Board.js";
import LevelLoader from "./core/board/LevelLoader.js";
import MapDesign from "./core/board/MapDesign.js";
import BoardPainter from "./browser/BoardPainter.js";
import BrowserUtils from "./browser/BrowserUtils.js";
import DetailsPanelPainter from "./browser/DetailsPanelPainter.js";
import GameController from "./browser/GameController.js";
import IconTemplates from "./browser/IconTemplates.js";
import InputHandler from "./browser/InputHandler.js";
import LevelManager from "./browser/LevelManager.js";
import OptionsPanel from "./browser/OptionsPanel.js";
import Presenter from "./browser/Presenter.js";
import SoundManager from "./browser/SoundManager.js";
import TopBar from "./browser/TopBar.js";
import CommandRunner from "./core/game/CommandRunner.js";
import Encounter from "./core/game/Encounter.js";
import Random from "./core/game/Random.js";
import TurnManager from "./core/game/TurnManager.js";
import AI from "./core/players/AI.js";
import Human from "./core/players/Human.js";
import Neutral from "./core/players/Neutral.js";
import NamesManager from "./core/units/NamesManager.js";
import UnitFactory from "./core/units/UnitFactory.js";

// Creates all the modules and connects them. It's the only place that knows both the game rules and the browser
export default function Game(
  startingMapLevel,
  muteNarration,
  enableAnimations,
  enableModals,
  seed
) {
  const browserUtils = new BrowserUtils(enableModals);
  const mapDesign = new MapDesign();
  if (!/^\d+$/.test(startingMapLevel) || !mapDesign.blueprints[startingMapLevel]) {
    browserUtils.showMessage(
      "That map doesn't exist. Starting on map 1.",
      browserUtils.redirectToFirstMap
    );
    return;
  }

  // Game rules
  const random = new Random(seed);
  const board = new Board();
  const namesManager = new NamesManager(random);
  const unitFactory = new UnitFactory();
  const players = {
    human: new Human(board),
    ai: new AI(board, random),
    neutral: new Neutral(),
  };
  const levelLoader = new LevelLoader(
    board,
    mapDesign,
    namesManager,
    unitFactory
  );
  const encounter = new Encounter(namesManager, board, random);
  const turnManager = new TurnManager(
    encounter,
    namesManager,
    board,
    unitFactory
  );
  const commandRunner = new CommandRunner(players, encounter, turnManager);

  // Browser
  const soundManager = new SoundManager(muteNarration);
  const boardPainter = new BoardPainter(new IconTemplates());
  const detailsPanelPainter = new DetailsPanelPainter();
  const presenter = new Presenter(
    boardPainter,
    detailsPanelPainter,
    soundManager,
    browserUtils,
    enableAnimations
  );
  const gameController = new GameController(
    players,
    levelLoader,
    commandRunner,
    new LevelManager(browserUtils, mapDesign, soundManager, startingMapLevel),
    presenter,
    boardPainter,
    detailsPanelPainter,
    new OptionsPanel(presenter, soundManager, browserUtils),
    new TopBar()
  );

  gameController.startLevel(startingMapLevel);
  new InputHandler(gameController, board, players.human);
}
