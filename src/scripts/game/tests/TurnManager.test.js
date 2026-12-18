import { beforeEach, describe, expect, it, vi } from "vitest";
import Board from "../../board/Board.js";
import UnitFactory from "../../units/UnitFactory.js";
import TurnManager from "../TurnManager.js";

describe("TurnManager", () => {
  let encounter, namesManager, board, turnManager, players;

  // Ends the turn, and returns the events of a type
  const endTurn = (type) =>
    turnManager.endTurn(players).filter((event) => event.type === type);

  beforeEach(() => {
    encounter = { check: vi.fn(() => []) };
    namesManager = { getRandomName: vi.fn(() => "Mock Name") };
    board = new Board();

    turnManager = new TurnManager(
      encounter,
      namesManager,
      board,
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
      chooseMoves: () => [],
      chooseUpgrades: () => [],
    };
    players = { human, ai };
  });

  //endTurn
  describe("When turn is finished and a Human Town has empty space", () => {
    it("A new Human Soldier will be created", () => {
      const position = { row: 1, column: 0 };

      players.human.units.towns.push({
        position,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      const events = endTurn("UNIT_SPAWNED");

      expect(events).toEqual([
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
    it("A new Soldier will NOT be created on out-of-bottom-bounds", () => {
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

      const events = endTurn("UNIT_SPAWNED");

      expect(events).toEqual([]);
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });

    it("A new Soldier will NOT be created on out-of-top-bounds", () => {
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

      const events = endTurn("UNIT_SPAWNED");

      expect(events).toEqual([]);
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });

    it("A new Soldier will NOT be created on out-of-right-bounds", () => {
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

      const events = endTurn("UNIT_SPAWNED");

      expect(events).toEqual([]);
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });

    it("A new Soldier will NOT be created on out-of-left-bounds", () => {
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

      const events = endTurn("UNIT_SPAWNED");

      expect(events).toEqual([]);
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });
  });

  describe("When turn is finished and Town has empty spaces but only 1 quantity", () => {
    it("Only 1 new Soldier will be created", () => {
      const position = { row: 1, column: 0 };

      players.human.units.towns.push({
        position,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      const events = endTurn("UNIT_SPAWNED");

      expect(events.length).toBe(1);
      expect(encounter.check).toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(1);
    });
  });

  describe("When turn is finished and an AI Town has empty space", () => {
    it("A new AI Soldier will be created", () => {
      const position = { row: 1, column: 0 };

      players.ai.units.towns.push({
        position,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      const events = endTurn("UNIT_SPAWNED");

      expect(events.length).toBe(1);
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
    ])("%o only creates Soldiers inside of the board", (position, mobs) => {
      players.ai.units.towns.push({
        position,
        stats: { quantity: 4, quality: 1 },
      });

      turnManager.endTurn(players);

      expect(players.ai.units.mobs.map((mob) => mob.position)).toEqual(mobs);
    });
  });
  describe("When turn is finished and the level has not ended", () => {
    it("Human and AI will gain 3 gold", () => {
      const events = endTurn("GOLD_CHANGED");

      expect(players.ai.gold).toBe(4);
      expect(players.human.gold).toBe(4);
      expect(events).toEqual([
        { type: "GOLD_CHANGED", player: "human", gold: 4 },
        { type: "GOLD_CHANGED", player: "ai", gold: 4 },
      ]);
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

      const events = endTurn("UNIT_UPDATED");

      expect(players.human.units.mobs[0].movements).toBe(totalMovements);
      expect(events).toEqual([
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

      const events = endTurn("UNIT_UPDATED");

      expect(events).toEqual([]);
    });
  });

  describe("When turn is finished and an AI Soldier exists", () => {
    it("They recover all their movements after moving", () => {
      const totalMovements = 3;

      players.ai.units.mobs.push({
        position: { row: 0, column: 0 },
        movements: 1,
        totalMovements: totalMovements,
      });

      players.ai.chooseMoves = () => [
        { unit: players.ai.units.mobs[0], to: null },
      ];

      turnManager.endTurn(players);

      expect(players.ai.units.mobs[0].movements).toBe(totalMovements);
    });
  });

  describe("When a Soldier dies on the encounters at the end of the turn", () => {
    it.each(["human", "ai"])("the next %s one is also checked", (player) => {
      const createMob = (column) => ({
        position: { row: 0, column },
        movements: 0,
        totalMovements: 2,
      });
      const { mobs } = players[player].units;
      const dead = createMob(0);
      const next = createMob(5);
      mobs.push(dead, next);
      mobs.forEach(board.addUnit);
      encounter.check.mockImplementation((unit) => {
        if (unit === dead) {
          board.removeUnit(unit);
          mobs.splice(mobs.indexOf(unit), 1);
        }
        return [];
      });

      turnManager.endTurn(players);

      expect(encounter.check).toHaveBeenCalledWith(next, players);
      expect(mobs).toEqual([next]);
      expect(next.movements).toBe(player === "human" ? 2 : 0);
    });
  });

  describe("When the AI plays its turn", () => {
    const to = { row: 0, column: 1 };
    let unit;

    beforeEach(() => {
      unit = { position: { row: 0, column: 0 }, movements: 1 };
      unit.totalMovements = 1;
      players.ai.moveSoldier = vi.fn(() => [{ type: "UNIT_MOVED" }]);
    });

    it("moves the soldiers it chooses, and checks their encounters", () => {
      players.ai.chooseMoves = () => [{ unit, to }];
      encounter.check.mockReturnValue([{ type: "UNIT_UPDATED" }]);

      const events = turnManager.endTurn(players);

      expect(players.ai.moveSoldier).toHaveBeenCalledWith(unit, to);
      expect(encounter.check).toHaveBeenCalledWith(unit, players);
      expect(events.map(({ type }) => type)).toEqual([
        "AI_TURN_STARTED",
        "UNIT_ACTION_STARTED",
        "UNIT_MOVED",
        "UNIT_UPDATED",
        "UNIT_ACTION_ENDED",
        "GOLD_CHANGED",
        "GOLD_CHANGED",
      ]);
    });

    it("doesn't move the soldiers that don't have where to go", () => {
      players.ai.chooseMoves = () => [{ unit, to: null }];

      turnManager.endTurn(players);

      expect(players.ai.moveSoldier).not.toHaveBeenCalled();
      expect(encounter.check).toHaveBeenCalledWith(unit, players);
    });

    it("does each upgrade before choosing the next one", () => {
      const calls = [];
      players.ai.upgradeTown = (_town, stat) => {
        calls.push(`upgrade ${stat}`);
        return [];
      };
      players.ai.chooseUpgrades = function* () {
        calls.push("choose quality");
        yield { town: {}, stat: "quality" };
        calls.push("choose quantity");
        yield { town: {}, stat: "quantity" };
      };

      turnManager.endTurn(players);

      expect(calls).toEqual([
        "choose quality",
        "upgrade quality",
        "choose quantity",
        "upgrade quantity",
      ]);
    });
  });
});
