import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { beforeEach, describe, expect, it, vi } from "vitest";

const factionSource = readFileSync(
  new URL("../Faction.js", import.meta.url),
  "utf8"
);
const playerSource = readFileSync(
  new URL("../Player.js", import.meta.url),
  "utf8"
);
const { Player } = runInNewContext(
  `${factionSource}\n${playerSource}\n({ Player })`
);
const mapDesignSource = readFileSync(
  new URL("../../board/MapDesign.js", import.meta.url),
  "utf8"
);
const MapDesign = runInNewContext(`${mapDesignSource}\nMapDesign`);
const levelManagerSource = readFileSync(
  new URL("../../board/LevelManager.js", import.meta.url),
  "utf8"
);
const LevelManager = runInNewContext(`${levelManagerSource}\nLevelManager`);

describe("Player", () => {
  let currentMapLevel, browserUtils, levelManager, mapDesign, players;
  let boardManager, boardPainter, player;

  beforeEach(() => {
    currentMapLevel = 1;
    boardManager = { getIcon: vi.fn(() => null) };
    boardPainter = { clearCell: vi.fn() };
    player = new Player(boardManager, boardPainter);
    browserUtils = {
      navigateToDefaultMap: vi.fn(),
      showMessage: vi.fn(),
    };
    mapDesign = new MapDesign();
    const soundManager = {
      narrate: vi.fn(() => ({ read: vi.fn() })),
    };
    levelManager = new LevelManager(
      browserUtils,
      mapDesign,
      soundManager,
      currentMapLevel
    );
    browserUtils.showMessage.mockClear();
    players = {
      human: { units: { mobs: [], towns: [] } },
      ai: { units: { mobs: [], towns: [] } },
    };
  });

  describe("When player tries to move soldier to a nearby cell", () => {
    it("Soldier will be moved, and it will loose the used movements", () => {
      const unit = { cell: "icon00a", player: "human", movements: 2 };
      const target = "cell02";

      const result = player.moveSoldier(unit, target);

      expect(boardPainter.clearCell).toHaveBeenCalledWith("0", "0");
      expect(result).toBe(unit);
      expect(unit.movements).toBe(0);
    });
  });

  describe("when there are roman units and barbarian soldiers", () => {
    beforeEach(() => {
      players.human.units.mobs.push({ player: "human", type: "Soldier" });
      players.human.units.towns.push({ player: "human", type: "Town" });
      players.ai.units.mobs.push({ player: "ai", type: "Soldier" });
    });

    it("does not end the level or show a message", () => {
      const callback = vi.fn();

      levelManager.checkEndOfLevelCondition(currentMapLevel, players, callback);

      expect(browserUtils.showMessage).not.toHaveBeenCalled();
      expect(callback).toHaveBeenCalledWith(null);
    });
  });

  describe("when there aren't any roman soldiers", () => {
    beforeEach(() => {
      players.human.units.towns.push({ player: "human", type: "Town" });
      players.ai.units.mobs.push({ player: "ai", type: "Soldier" });
    });

    it("shows the defeat message and reports the current level", () => {
      const defeatMessage = "The Barbarians are everywhere! Rome will fall...";
      const callback = vi.fn();

      levelManager.checkEndOfLevelCondition(currentMapLevel, players, callback);

      expect(browserUtils.showMessage).toHaveBeenCalledWith(
        defeatMessage,
        expect.any(Function)
      );
      expect(callback).not.toHaveBeenCalled();

      browserUtils.showMessage.mock.calls[0][1]();

      expect(callback).toHaveBeenCalledWith(currentMapLevel);
    });
  });

  describe("when there aren't any barbarian units", () => {
    beforeEach(() => {
      players.human.units.mobs.push({ player: "human", type: "Soldier" });
      players.human.units.towns.push({ player: "human", type: "Town" });
    });

    it("shows the next map and reports the incremented level", () => {
      const victoryMessage = "Victory! The area is safe again.";
      const nextLevelMessage =
        "Even little mountain towns have the right to be protected against the sadistic Barbarians!";
      const callback = vi.fn();

      levelManager.checkEndOfLevelCondition(currentMapLevel, players, callback);

      expect(browserUtils.showMessage).toHaveBeenCalledWith(
        victoryMessage,
        expect.any(Function)
      );
      browserUtils.showMessage.mock.calls[0][1]();

      expect(browserUtils.showMessage).toHaveBeenCalledWith(nextLevelMessage);
      expect(callback).toHaveBeenCalledWith(currentMapLevel + 1);
    });
  });

  describe("when there aren't any barbarian units and there are no more levels left", () => {
    beforeEach(() => {
      players.human.units.mobs.push({ player: "human", type: "Soldier" });
      players.human.units.towns.push({ player: "human", type: "Town" });
    });

    it("shows the completion message and resets the map after acknowledgement", () => {
      const victoryMessage = "Victory! The area is safe again.";
      const completionMessage =
        "Congratulations, you completed the game! Those Barbarians won't be a threat for our beloved Rome anymore... right?";
      const callback = vi.fn();
      currentMapLevel = mapDesign.blueprints.length - 1;

      levelManager.checkEndOfLevelCondition(currentMapLevel, players, callback);
      expect(browserUtils.showMessage).toHaveBeenCalledWith(
        victoryMessage,
        expect.any(Function)
      );
      browserUtils.showMessage.mock.calls[0][1]();

      expect(browserUtils.showMessage).toHaveBeenCalledWith(
        completionMessage,
        expect.any(Function)
      );
      browserUtils.showMessage.mock.calls[1][1]();

      expect(callback).toHaveBeenCalledWith(mapDesign.blueprints.length);
      expect(browserUtils.navigateToDefaultMap).toHaveBeenCalled();
    });
  });
});
