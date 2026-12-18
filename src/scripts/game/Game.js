import Board from "../board/Board.js";
import BoardManager from "../board/BoardManager.js";
import LevelManager from "../board/LevelManager.js";
import MapDesign from "../board/MapDesign.js";
import BoardPainter from "../browser/BoardPainter.js";
import BrowserUtils from "../browser/BrowserUtils.js";
import DetailsPanelPainter from "../browser/DetailsPanelPainter.js";
import Presenter from "../browser/Presenter.js";
import { getCellId, getIconId, getPosition } from "../browser/domIds.js";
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
  this.infoLayer = new InfoLayer(this.detailsPanelPainter, this.presenter);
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

  this.currentMapLevel = startingMapLevel;
  // While a turn is being shown, the state of the game is already the one at the end of the turn
  this.isPlayingTurn = false;

  this.boardManager.generate(this.currentMapLevel, this.players);

  this.bindIconClick();
  this.bindAll();

  // TODO: finish implementation of this fn
  /////////randomMapGenerator(x, A, E, N, a, e, n)///////
  //randomMapGenerator(10, 2, 2, 3, 5, 5, 5);
  //mapGenerator(randomMapGenerator(10, 2, 2, 3, 2, 3, 2)); // <= 64
}

Game.prototype.currentMapLevel;

// Classes
Game.prototype.namesManager;
Game.prototype.iconTemplates;
Game.prototype.board;
Game.prototype.boardManager;
Game.prototype.levelManager;
Game.prototype.infoLayer;
Game.prototype.turnManager;
Game.prototype.encounter;
Game.prototype.players;

Game.prototype.getUnit = function (icon) {
  const unitsAnnotationCorralation = {
      e: ["ai", "mobs"],
      E: ["ai", "towns"],
      a: ["human", "mobs"],
      A: ["human", "towns"],
      n: ["neutral", "mobs"],
      N: ["neutral", "towns"],
    },
    annotation = icon[icon.length - 1];

  const units =
    this.players[unitsAnnotationCorralation[annotation][0]].units[
      unitsAnnotationCorralation[annotation][1]
    ];

  return units.find((unit) => getIconId(unit) === icon);
};

Game.prototype.resetOptionsButton = function () {
  document.getElementById("toggle-options").innerHTML = "🔽 Open Options ⚙";
  document.getElementById("options").className = "info hidden-div";
};

// Returns true if the soldier could be moved to the target (the id of an element)
Game.prototype.moveSoldier = function (unit, target) {
  const events = this.players.human.moveSoldier(unit, getPosition(target));
  const isMoved = events.some(({ type }) => type === "UNIT_MOVED");

  this.presenter.present(events);
  if (isMoved) {
    this.presenter.present(this.encounter.check(unit, this.players));
  }

  return isMoved;
};

Game.prototype.onCellClick = function (event, unit) {
  const target = event.target.id;

  //if this cell has an icon and the icon represents unit or town data, show that data instead of moving unit
  if (target.indexOf("icon") !== -1 && this.getUnit(target)) {
    //        showIconData.apply(targetIcon);
    event.stopPropagation();

    let modeToActivate = this.infoLayer.checkUnitInfo(event, this.players);

    if (modeToActivate.mode === "move") {
      this.moveMode.call(this, modeToActivate.unit);
    }
  } else if (unit.movements > 0 && getCellId(unit.position) !== target) {
    if (this.moveSoldier(unit, target)) {
      this.levelManager.checkEndOfLevelCondition(
        this.currentMapLevel,
        this.players,
        (newMapLevel) => {
          if (newMapLevel) {
            this.currentMapLevel = newMapLevel;
            this.boardManager.generate(this.currentMapLevel, this.players);
            this.bindDrag();
          }

          this.resetBoardBindings();
        }
      );
    }
  }
};

// Allows soldier to move while movements left
Game.prototype.moveMode = function (unit) {
  document.querySelectorAll(".cell").forEach((cell) => {
    cell.onclick = (event) => {
      cell.onclick = null;
      this.onCellClick.call(this, event, unit);
    };
  });

  document.getElementById("destroy").onclick = () => {
    if (confirm("Do you want to destroy current soldier?")) {
      this.presenter.present(this.encounter.destroyUnit(unit, this.players));
      this.levelManager.checkEndOfLevelCondition(
        this.currentMapLevel,
        this.players,
        (newMapLevel) => {
          if (newMapLevel) {
            this.currentMapLevel = newMapLevel;
            this.boardManager.generate(this.currentMapLevel, this.players);
            this.bindDrag();
          }

          this.resetBoardBindings();
        }
      );
    }
  };

  document.getElementById("improve_strength").onclick = () => {
    this.presenter.present(this.players.human.upgradeSoldier(unit));
  };
};

Game.prototype.bindDrag = function () {
  document.querySelectorAll(".cell").forEach((node) => {
    const handleDrop = (event) => {
      event.preventDefault();

      if (this.isPlayingTurn) {
        return;
      }

      var data = event.dataTransfer.getData("Text");

      const checkEncounter = (unit) => {
        const target = event.target.id;

        //if this cell has an icon and the icon represents unit or town data, don't do anything
        if (
          (target.indexOf("icon") === -1 || !this.getUnit(target)) &&
          unit.movements > 0 &&
          getCellId(unit.position) !== target
        ) {
          if (this.moveSoldier(unit, target)) {
            this.levelManager.checkEndOfLevelCondition(
              this.currentMapLevel,
              this.players,
              (newMapLevel) => {
                if (newMapLevel) {
                  this.currentMapLevel = newMapLevel;
                  this.boardManager.generate(
                    this.currentMapLevel,
                    this.players
                  );
                  this.bindDrag();
                }

                this.resetBoardBindings();
              }
            );
          }
        } else {
          this.browserUtils.showMessage("Invalid movement");
        }
      };

      const draggedIcon = data.replace("tooltip", "icon");

      const unit = this.infoLayer.findUnit(
        draggedIcon,
        this.players.human.units.mobs
      );
      checkEncounter(unit);
    };

    node.addEventListener("drop", handleDrop, false);

    node.addEventListener(
      "dragover",
      (event) => {
        event.preventDefault();
      },
      false
    );
  });
};

Game.prototype.bindIconClick = function () {
  document.querySelectorAll(".icon").forEach((icon) => {
    icon.onclick = (event) => {
      icon.onclick = null;
      event.stopPropagation();

      this.resetOptionsButton();
      let modeToActivate = this.infoLayer.checkUnitInfo(event, this.players);

      if (modeToActivate.mode === "move") {
        this.moveMode.call(this, modeToActivate.unit);
      } else {
        this.bindIconClick();
      }
    };
  });

  Array.from(document.getElementsByClassName("icon-wrapper")).forEach(
    (node) => {
      const handleDragstart = (event) => {
        event.dataTransfer.setData("Text", event.currentTarget.id);
      };

      node.addEventListener("dragstart", handleDragstart, false);
    }
  );
};

Game.prototype.resetBoardBindings = function () {
  document.querySelectorAll(".cell, .icon").forEach((node) => {
    node.onclick = null;
  });
  this.bindIconClick();
  document.getElementById("info").classList.add("hidden-div");
};

Game.prototype.bindAll = function () {
  document.getElementById("close").addEventListener("click", () => {
    this.resetBoardBindings.call(this);
  });

  document
    .getElementById("close-options")
    .addEventListener("click", this.resetOptionsButton.bind(this));

  document.getElementById("toggle-options").addEventListener(
    "click",
    function () {
      document.getElementById("info").classList.add("hidden-div");

      const optionsComponent = document.getElementById("options");

      if (optionsComponent.className.includes("hidden-div")) {
        document.getElementById("toggle-options").innerHTML =
          "🔼 Close Options ⚙";
        optionsComponent.className = "info";
      } else {
        this.resetOptionsButton();
      }
    }.bind(this)
  );

  document.getElementById("reset_map").addEventListener("click", () => {
    if (confirm("⏮ Reset current map?")) {
      this.boardManager.generate(this.currentMapLevel, this.players);
      this.bindIconClick();
      this.bindDrag();
    }
  });

  document.getElementById("end_turn").addEventListener("click", () => {
    const startHumanTurn = (newMapLevel) => {
      this.isPlayingTurn = false;

      if (newMapLevel) {
        this.currentMapLevel = newMapLevel;
        this.boardManager.generate(this.currentMapLevel, this.players);
        this.bindDrag();
      }

      document.getElementById("end_turn").innerHTML =
        "<b>⏩ End turn</b> (+3 💰)";
      document.getElementById("end_turn").disabled = false;
      document.getElementById("reset_map").disabled = false;
      document.getElementById("toggle-options").disabled = false;

      document.getElementById("enable_animations").disabled = false;
      this.bindIconClick();
    };

    document.getElementById("end_turn").innerHTML = "🤖 AI Turn...";
    document.getElementById("end_turn").disabled = true;
    document.getElementById("reset_map").disabled = true;
    document.getElementById("toggle-options").disabled = true;
    document.getElementById("enable_animations").disabled = true;
    document.querySelectorAll(".cell, .icon").forEach((node) => {
      node.onclick = null;
    });
    document.getElementById("info").classList.add("hidden-div");
    this.resetOptionsButton();

    this.isPlayingTurn = true;
    this.presenter
      .play(this.turnManager.endTurn(this.players))
      .then(() =>
        this.levelManager.checkEndOfLevelCondition(
          this.currentMapLevel,
          this.players,
          startHumanTurn
        )
      );
  });

  const enableNarrationCheckbox = document.getElementById("enable_narration");
  enableNarrationCheckbox &&
    enableNarrationCheckbox.addEventListener("change", ({ currentTarget }) => {
      var narrator = this.soundManager.narrator;
      if (!narrator.isMuted) {
        currentTarget.innerHTML = "Unmute Narration";
        narrator.mute();
      } else {
        currentTarget.innerHTML = "Mute Narration";
        narrator.unmute();
      }
    });

  const enableAnimationsCheckbox = document.getElementById("enable_animations");
  enableAnimationsCheckbox &&
    enableAnimationsCheckbox.addEventListener("change", ({ currentTarget }) => {
      this.presenter.enableAnimations = currentTarget.checked;
    });

  const enableModalsCheckbox = document.getElementById("enable_modals");
  enableModalsCheckbox &&
    enableModalsCheckbox.addEventListener("change", ({ currentTarget }) => {
      if (currentTarget.checked) {
        this.browserUtils.enableModals();
      } else {
        this.browserUtils.disableModals();
      }
    });

  this.bindDrag();
};
