import { beforeEach, describe, expect, it, vi } from "vitest";
import Board from "../../board/Board.js";
import LevelManager from "../../board/LevelManager.js";
import MapDesign from "../../board/MapDesign.js";
import Player from "../Player.js";

describe("Player", () => {
  let currentMapLevel, browserUtils, levelManager, mapDesign, players;
  let board, player;

  beforeEach(() => {
    currentMapLevel = 1;
    board = new Board();
    browserUtils = {
      navigateToDefaultMap: vi.fn(),
      showMessage: vi.fn(),
    };
    player = new Player(board);
    player.name = "human";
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
      const unit = {
        position: { row: 0, column: 0 },
        player: "human",
        movements: 2,
      };
      board.addUnit(unit);
      const target = { row: 0, column: 2 };

      const events = player.moveSoldier(unit, target);

      expect(events).toEqual([
        { type: "UNIT_MOVED", unit, from: { row: 0, column: 0 } },
      ]);
      expect(unit.movements).toBe(0);
      expect(board.isEmpty({ row: 0, column: 0 })).toBe(true);
      expect(board.getUnit({ row: 0, column: 2 })).toBe(unit);
    });
  });

  describe("When player tries to move soldier to an invalid target", () => {
    it.each([
      ["a cell with an obstacle", { row: 0, column: 1 }],
      ["a cell with other unit", { row: 1, column: 0 }],
      ["something that isn't a cell", null],
      ["a cell that is too far", { row: 0, column: 3 }],
    ])("Soldier won't be moved to %s", (_description, target) => {
      const unit = {
        position: { row: 0, column: 0 },
        player: "human",
        movements: 2,
      };
      board.addUnit(unit);
      board.addUnit({ position: { row: 1, column: 0 }, player: "ai" });
      board.addObstacle({ row: 0, column: 1 });

      expect(player.moveSoldier(unit, target)).toEqual([
        { type: "MOVE_REJECTED", player: "human" },
      ]);

      expect(unit.movements).toBe(2);
      expect(board.getUnit({ row: 0, column: 0 })).toBe(unit);
    });
  });

  describe(".upgradeTown", () => {
    let town;

    beforeEach(() => {
      town = {
        player: "human",
        stats: {
          quantity: 1,
          quality: 2,
          quantityUpgradePrice: 1,
          qualityUpgradePrice: 2,
        },
      };
    });

    it("improves the stat, doubles its price and spends the gold", () => {
      player.gold = 5;

      const events = player.upgradeTown(town, "quality");

      expect(town.stats).toEqual({
        quantity: 1,
        quality: 3,
        quantityUpgradePrice: 1,
        qualityUpgradePrice: 4,
      });
      expect(player.gold).toBe(3);
      expect(events).toEqual([
        { type: "GOLD_CHANGED", player: "human", gold: 3 },
        { type: "TOWN_UPGRADED", town },
      ]);
    });

    it("changes nothing if there isn't enough gold", () => {
      player.gold = 1;

      const events = player.upgradeTown(town, "quality");

      expect(town.stats.quality).toBe(2);
      expect(player.gold).toBe(1);
      expect(events).toEqual([{ type: "UPGRADE_REJECTED", player: "human" }]);
    });
  });

  describe(".upgradeSoldier", () => {
    it("doubles the strength and spends the gold", () => {
      const unit = { player: "human", strength: 2 };
      player.gold = 3;

      const events = player.upgradeSoldier(unit);

      expect(unit.strength).toBe(4);
      expect(player.gold).toBe(1);
      expect(events).toEqual([
        { type: "GOLD_CHANGED", player: "human", gold: 1 },
        { type: "SOLDIER_UPGRADED", unit },
      ]);
    });

    it("changes nothing if there isn't enough gold", () => {
      const unit = { player: "human", strength: 2 };
      player.gold = 1;

      const events = player.upgradeSoldier(unit);

      expect(unit.strength).toBe(2);
      expect(player.gold).toBe(1);
      expect(events).toEqual([{ type: "UPGRADE_REJECTED", player: "human" }]);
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
