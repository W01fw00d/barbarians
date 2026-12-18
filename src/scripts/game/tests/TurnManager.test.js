import { beforeEach, describe, expect, it, vi } from "vitest";
import Board from "../../board/Board.js";
import UnitFactory from "../../units/UnitFactory.js";
import TurnManager from "../TurnManager.js";

const flushAsyncCallbacks = () =>
  new Promise((resolve) => setTimeout(resolve, 0));

describe("TurnManager", () => {
  const getEvents = (type) =>
    presenter.present.mock.calls
      .flatMap(([events]) => events)
      .filter((event) => event.type === type);
  let currentMapLevel, encounter, levelManager, namesManager;
  let board, presenter, animationManager, turnManager, players;

  beforeEach(() => {
    currentMapLevel = 1;
    encounter = { check: vi.fn(() => []) };
    levelManager = { checkEndOfLevelCondition: vi.fn() };
    namesManager = { getRandomName: vi.fn(() => "Mock Name") };
    board = new Board();
    presenter = { present: vi.fn() };
    animationManager = {
      enableAnimations: false,
      sleepHalfStep: vi.fn(() => Promise.resolve()),
    };

    turnManager = new TurnManager(
      encounter,
      levelManager,
      namesManager,
      board,
      {},
      presenter,
      animationManager,
      new UnitFactory()
    );

    const human = {
      name: "human",
      gold: 1,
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
      const position = { row: 1, column: 0 };

      players.human.units.towns.push({
        position,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(getEvents("UNIT_SPAWNED")).toEqual([
        { type: "UNIT_SPAWNED", unit: players.human.units.mobs[0] },
      ]);
      expect(players.human.units.mobs[0]).toMatchObject({
        player: "human",
        name: "Mock Name",
        position: { row: 2, column: 0 },
        movements: 2,
        strength: 1,
      });
      expect(encounter.check).toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(1);
    });
  });

  describe("When turn is finished and a Town has no empty spaces", () => {
    it("A new Soldier will NOT be created on out-of-bottom-bounds", async () => {
      const position = { row: 7, column: 3 };

      [
        { row: 6, column: 3 },
        { row: 7, column: 2 },
        { row: 7, column: 4 },
      ].forEach(board.addObstacle);

      players.human.units.towns.push({
        position,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(getEvents("UNIT_SPAWNED")).toEqual([]);
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });

    it("A new Soldier will NOT be created on out-of-top-bounds", async () => {
      const position = { row: 0, column: 3 };

      [
        { row: 1, column: 3 },
        { row: 0, column: 2 },
        { row: 0, column: 4 },
      ].forEach(board.addObstacle);

      players.human.units.towns.push({
        position,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(getEvents("UNIT_SPAWNED")).toEqual([]);
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });

    it("A new Soldier will NOT be created on out-of-right-bounds", async () => {
      const position = { row: 3, column: 7 };

      [
        { row: 3, column: 6 },
        { row: 2, column: 7 },
        { row: 4, column: 7 },
      ].forEach(board.addObstacle);

      players.human.units.towns.push({
        position,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(getEvents("UNIT_SPAWNED")).toEqual([]);
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });

    it("A new Soldier will NOT be created on out-of-left-bounds", async () => {
      const position = { row: 3, column: 0 };

      [
        { row: 3, column: 1 },
        { row: 2, column: 0 },
        { row: 4, column: 0 },
      ].forEach(board.addObstacle);

      players.human.units.towns.push({
        position,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(getEvents("UNIT_SPAWNED")).toEqual([]);
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });
  });

  describe("When turn is finished and Town has empty spaces but only 1 quantity", () => {
    it("Only 1 new Soldier will be created", async () => {
      const position = { row: 1, column: 0 };

      players.human.units.towns.push({
        position,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(getEvents("UNIT_SPAWNED").length).toBe(1);
      expect(encounter.check).toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(1);
    });
  });

  describe("When turn is finished and an AI Town has empty space", () => {
    it("A new AI Soldier will be created", async () => {
      const position = { row: 1, column: 0 };

      players.ai.units.towns.push({
        position,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(getEvents("UNIT_SPAWNED").length).toBe(1);
      expect(encounter.check).toHaveBeenCalled();
      expect(players.ai.units.mobs.length).toBe(1);
    });
  });
  describe("When turn is finished and a Town is in a corner of the board", () => {
    it.each([
      [
        { row: 0, column: 0 },
        [
          { row: 1, column: 0 },
          { row: 0, column: 1 },
        ],
      ],
      [
        { row: 0, column: 7 },
        [
          { row: 1, column: 7 },
          { row: 0, column: 6 },
        ],
      ],
      [
        { row: 7, column: 0 },
        [
          { row: 7, column: 1 },
          { row: 6, column: 0 },
        ],
      ],
      [
        { row: 7, column: 7 },
        [
          { row: 6, column: 7 },
          { row: 7, column: 6 },
        ],
      ],
    ])(
      "%o only creates Soldiers inside of the board",
      async (position, mobs) => {
        players.ai.units.towns.push({
          position,
          stats: { quantity: 4, quality: 1 },
        });

        turnManager.endTurn(currentMapLevel, players);
        await flushAsyncCallbacks();

        expect(players.ai.units.mobs.map((mob) => mob.position)).toEqual(mobs);
      }
    );
  });
  describe("When turn is finished and the level has not ended", () => {
    it("Human and AI will gain 3 gold", () => {
      turnManager.endTurn(currentMapLevel, players);

      expect(players.ai.gold).toBe(4);
      expect(players.human.gold).toBe(4);
      expect(getEvents("GOLD_CHANGED")).toEqual([
        { type: "GOLD_CHANGED", player: "human", gold: 4 },
        { type: "GOLD_CHANGED", player: "ai", gold: 4 },
      ]);
    });

    it("The End of Level Condition is checked", () => {
      turnManager.endTurn(currentMapLevel, players);

      expect(levelManager.checkEndOfLevelCondition).toHaveBeenCalled();
    });
  });
  describe("When turn is finished and a Human Soldier exists", () => {
    it("They recover all their movements and an event is sent", () => {
      const totalMovements = 3;
      const name = "name";
      const strength = 1;
      const movements = 1;

      players.human.units.mobs.push({
        position: { row: 0, column: 0 },
        name: name,
        strength: strength,
        movements: movements,
        totalMovements: totalMovements,
      });
      board.addUnit(players.human.units.mobs[0]);

      turnManager.endTurn(currentMapLevel, players);

      expect(players.human.units.mobs[0].movements).toBe(totalMovements);
      expect(getEvents("UNIT_UPDATED")).toEqual([
        { type: "UNIT_UPDATED", unit: players.human.units.mobs[0] },
      ]);
    });

    it("There's no event if they are killed on their last encounter", () => {
      const mob = {
        position: { row: 0, column: 0 },
        movements: 1,
        totalMovements: 2,
      };
      players.human.units.mobs.push(mob);
      board.addUnit(mob);
      encounter.check.mockImplementation(() => {
        board.removeUnit(mob);
        return [];
      });

      turnManager.endTurn(currentMapLevel, players);

      expect(getEvents("UNIT_UPDATED")).toEqual([]);
    });
  });

  describe("When turn is finished and an AI Soldier exists", () => {
    it("They recover all their movements", () => {
      const totalMovements = 3;

      players.ai.units.mobs.push({
        position: { row: 0, column: 0 },
        movements: 1,
        totalMovements: totalMovements,
      });

      turnManager.endTurn(currentMapLevel, players);

      expect(players.ai.units.mobs[0].movements).toBe(totalMovements);
    });
  });
});
