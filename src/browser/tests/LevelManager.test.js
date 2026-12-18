import { beforeEach, describe, expect, it, vi } from "vitest";
import LevelManager from "../LevelManager.js";
import MapDesign from "../../core/board/MapDesign.js";
import { createPlayersFixture } from "../../core/board/tests/fixtures/players.js";

describe("LevelManager", () => {
  let currentMapLevel, browserUtils, levelManager, mapDesign, players;
  let read, soundManager;

  beforeEach(() => {
    currentMapLevel = 1;
    browserUtils = {
      navigateToDefaultMap: vi.fn(),
      showMessage: vi.fn(),
    };
    mapDesign = new MapDesign();
    read = vi.fn();
    soundManager = { narrate: () => ({ read }) };
    levelManager = new LevelManager(browserUtils, mapDesign, soundManager);
    browserUtils.showMessage.mockClear();
    players = createPlayersFixture();
  });

  describe("when the game starts", () => {
    it.each([
      [1, "Welcome, Roman General!"],
      [2, "Even little mountain towns"],
      [19, "A new map awaits you..."],
    ])(
      "on level %i, shows a single message and reads it when it's closed",
      (level, text) => {
        new LevelManager(browserUtils, mapDesign, soundManager, level);

        expect(browserUtils.showMessage).toHaveBeenCalledTimes(1);
        const [message, onClose] = browserUtils.showMessage.mock.calls[0];
        expect(message).toContain(text);
        expect(read).not.toHaveBeenCalled();

        onClose();

        expect(read).toHaveBeenCalledWith(message);
        expect(browserUtils.showMessage).toHaveBeenCalledTimes(1);
      }
    );
  });

  describe("when there are roman units and barbarian soldiers", () => {
    beforeEach(() => {
      players.human.units.mobs.push({
        player: "human",
        type: "Soldier",
        name: "Mock Name",
      });
      players.human.units.towns.push({
        player: "human",
        type: "Town",
        name: "Mock Name",
      });
      players.ai.units.mobs.push({
        player: "ai",
        type: "Soldier",
        name: "Mock Name",
      });
    });

    it("end of game shall not happen, no message shall be shown", () => {
      const callback = vi.fn();

      levelManager.checkEndOfLevelCondition(currentMapLevel, players, callback);

      expect(browserUtils.showMessage).not.toHaveBeenCalled();
      expect(callback).toHaveBeenCalledWith(null);
    });
  });

  describe("when there aren't any roman soldiers", () => {
    beforeEach(() => {
      players.human.units.towns.push({
        player: "human",
        type: "Town",
        name: "Mock Name",
      });
      players.ai.units.mobs.push({
        player: "ai",
        type: "Soldier",
        name: "Mock Name",
      });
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
      players.human.units.mobs.push({
        player: "human",
        type: "Soldier",
        name: "Mock Name",
      });
      players.human.units.towns.push({
        player: "human",
        type: "Town",
        name: "Mock Name",
      });
    });

    it("advances to the next map and shows the victory and level messages", () => {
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
      players.human.units.mobs.push({
        player: "human",
        type: "Soldier",
        name: "Mock Name",
      });
      players.human.units.towns.push({
        player: "human",
        type: "Town",
        name: "Mock Name",
      });
    });

    it("shows the completion message and resets the game", () => {
      const completionMessage =
        "Congratulations, you completed the game! Those Barbarians won't be a threat for our beloved Rome anymore... right?";
      const lastMapLevel = mapDesign.blueprints.length - 1;
      const callback = vi.fn();

      levelManager.checkEndOfLevelCondition(lastMapLevel, players, callback);

      browserUtils.showMessage.mock.calls[0][1]();

      expect(browserUtils.showMessage).toHaveBeenCalledWith(
        completionMessage,
        expect.any(Function)
      );
      expect(callback).toHaveBeenCalledWith(mapDesign.blueprints.length);

      browserUtils.showMessage.mock.calls[1][1]();

      expect(browserUtils.navigateToDefaultMap).toHaveBeenCalled();
    });
  });
});
