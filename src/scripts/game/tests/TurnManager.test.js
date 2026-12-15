import { beforeEach, describe, expect, it, vi } from "vitest";
import Board from "../../board/Board.js";
import getCoordinates from "../../board/getCoordinates.js";
import TurnManager from "../TurnManager.js";

const flushAsyncCallbacks = () =>
  new Promise((resolve) => setTimeout(resolve, 0));

describe("TurnManager", () => {
  let currentMapLevel, encounter, levelManager, namesManager;
  let iconTemplates,
    board,
    boardPainter,
    animationManager,
    turnManager,
    players;

  beforeEach(() => {
    currentMapLevel = 1;
    encounter = { check: vi.fn() };
    levelManager = { checkEndOfLevelCondition: vi.fn() };
    namesManager = { getRandomName: vi.fn(() => "Mock Name") };
    iconTemplates = {
      getHumanMob: vi.fn(() => "Human Mob"),
      getAIMob: vi.fn(() => "AI Mob"),
    };
    board = new Board();
    boardPainter = { paint: vi.fn() };
    animationManager = {
      enableAnimations: false,
      sleepHalfStep: vi.fn(() => Promise.resolve()),
    };

    turnManager = new TurnManager(
      encounter,
      levelManager,
      namesManager,
      iconTemplates,
      board,
      boardPainter,
      animationManager
    );

    const human = {
      name: "human",
      gold: 1,
      setGold: vi.fn(),
      units: { mobs: [], towns: [] },
    };
    const ai = {
      name: "ai",
      gold: 1,
      units: { mobs: [], towns: [] },
    };
    players = { human, ai };
    players.ai.performTurn = vi.fn((endAITurn, checkEncounter) => {
      players.ai.units.mobs.forEach(checkEncounter);
      endAITurn();
    });
  });

  //endTurn
  describe("When turn is finished and a Human Town has empty space", () => {
    it("A new Human Soldier will be created", async () => {
      const unitCell = "icon10A";

      players.human.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getHumanMob).toHaveBeenCalled();
      expect(boardPainter.paint).toHaveBeenCalledWith("#cell20", "Human Mob");
      expect(encounter.check).toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(1);
    });
  });

  describe("When turn is finished and a Town has no empty spaces", () => {
    it("A new Soldier will NOT be created on out-of-bottom-bounds", async () => {
      const unitCell = "icon73A";

      ["#cell63", "#cell72", "#cell74"].forEach((cell) =>
        board.addObstacle(getCoordinates(cell))
      );

      players.human.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getHumanMob).not.toHaveBeenCalled();
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });

    it("A new Soldier will NOT be created on out-of-top-bounds", async () => {
      const unitCell = "icon03A";

      ["#cell13", "#cell02", "#cell04"].forEach((cell) =>
        board.addObstacle(getCoordinates(cell))
      );

      players.human.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getHumanMob).not.toHaveBeenCalled();
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });

    it("A new Soldier will NOT be created on out-of-right-bounds", async () => {
      const unitCell = "icon37A";

      ["#cell36", "#cell27", "#cell47"].forEach((cell) =>
        board.addObstacle(getCoordinates(cell))
      );

      players.human.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getHumanMob).not.toHaveBeenCalled();
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });

    it("A new Soldier will NOT be created on out-of-left-bounds", async () => {
      const unitCell = "icon30A";

      ["#cell31", "#cell20", "#cell40"].forEach((cell) =>
        board.addObstacle(getCoordinates(cell))
      );

      players.human.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getHumanMob).not.toHaveBeenCalled();
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });
  });

  describe("When turn is finished and Town has empty spaces but only 1 quantity", () => {
    it("Only 1 new Soldier will be created", async () => {
      const unitCell = "icon10A";

      players.human.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getHumanMob).toHaveBeenCalled();
      expect(encounter.check).toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(1);
    });
  });

  describe("When turn is finished and an AI Town has empty space", () => {
    it("A new AI Soldier will be created", async () => {
      const unitCell = "icon10E";

      players.ai.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getAIMob).toHaveBeenCalled();
      expect(encounter.check).toHaveBeenCalled();
      expect(players.ai.units.mobs.length).toBe(1);
    });
  });
  describe("When turn is finished and a Town is in a corner of the board", () => {
    it.each([
      ["icon00E", ["icon10e", "icon01e"]],
      ["icon07E", ["icon17e", "icon06e"]],
      ["icon70E", ["icon71e", "icon60e"]],
      ["icon77E", ["icon67e", "icon76e"]],
    ])("%s only creates Soldiers inside of the board", async (cell, mobs) => {
      players.ai.units.towns.push({ cell, stats: { quantity: 4, quality: 1 } });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(players.ai.units.mobs.map((mob) => mob.cell)).toEqual(mobs);
    });
  });
  describe("When turn is finished and the level has not ended", () => {
    it("Human and AI will gain 3 gold", () => {
      turnManager.endTurn(currentMapLevel, players);

      expect(players.ai.gold).toBe(4);
      expect(players.human.setGold).toHaveBeenCalledWith(4);
    });

    it("The End of Level Condition is checked", () => {
      turnManager.endTurn(currentMapLevel, players);

      expect(levelManager.checkEndOfLevelCondition).toHaveBeenCalled();
    });
  });
  describe("When turn is finished and a Human Soldier exists", () => {
    it("They recover all their movements and are painted as active", () => {
      const totalMovements = 3;
      const id = "00a";
      const name = "name";
      const strength = 1;
      const movements = 1;

      players.human.units.mobs.push({
        cell: "icon" + id,
        name: name,
        strength: strength,
        movements: movements,
        totalMovements: totalMovements,
      });
      board.addUnit(players.human.units.mobs[0]);

      turnManager.endTurn(currentMapLevel, players);

      expect(players.human.units.mobs[0].movements).toBe(totalMovements);
      expect(iconTemplates.getHumanMob).toHaveBeenCalledWith(
        id,
        name,
        totalMovements,
        strength
      );
      expect(boardPainter.paint).toHaveBeenCalledWith("#cell00", "Human Mob");
    });

    it("They aren't painted if they are killed on their last encounter", () => {
      const mob = { cell: "icon00a", movements: 1, totalMovements: 2 };
      players.human.units.mobs.push(mob);
      board.addUnit(mob);
      encounter.check.mockImplementation(() => board.removeUnit(mob));

      turnManager.endTurn(currentMapLevel, players);

      expect(boardPainter.paint).not.toHaveBeenCalled();
    });
  });

  describe("When turn is finished and an AI Soldier exists", () => {
    it("They recover all their movements", () => {
      const totalMovements = 3;

      players.ai.units.mobs.push({
        cell: "icon00e",
        movements: 1,
        totalMovements: totalMovements,
      });

      turnManager.endTurn(currentMapLevel, players);

      expect(players.ai.units.mobs[0].movements).toBe(totalMovements);
    });
  });
});
