import { beforeEach, describe, expect, it } from "vitest";
import Board from "../../board/Board.js";
import Player from "../Player.js";

describe("Player", () => {
  let board, player;

  beforeEach(() => {
    board = new Board();
    player = new Player(board);
    player.name = "human";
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

  describe(".getSoldierRange", () => {
    const toKeys = (positions) =>
      positions.map(({ row, column }) => `${row}${column}`);
    const getRange = (movements) => {
      const unit = {
        position: { row: 0, column: 0 },
        player: "human",
        movements,
      };
      board.addUnit(unit);
      const { moves, attacks } = player.getSoldierRange(unit);

      return { moves: toKeys(moves).sort(), attacks: toKeys(attacks) };
    };

    it("has the empty cells that it can reach, and nothing to attack without enemies", () => {
      expect(getRange(2)).toEqual({
        moves: ["01", "02", "10", "11", "20"],
        attacks: [],
      });
    });

    it("uses the movements left", () => {
      board.addUnit({ position: { row: 0, column: 2 }, player: "ai" });
      board.addUnit({ position: { row: 0, column: 3 }, player: "ai" });

      expect(getRange(1)).toEqual({
        moves: ["01", "10"],
        attacks: ["02"],
      });
      expect(getRange(0)).toEqual({ moves: [], attacks: [] });
    });

    it("enemies can be attacked, but not obstacles or units of the player", () => {
      board.addUnit({ position: { row: 0, column: 1 }, player: "ai" });
      board.addUnit({ position: { row: 1, column: 1 }, player: "neutral" });
      board.addUnit({ position: { row: 2, column: 1 }, player: "human" });
      board.addObstacle({ row: 0, column: 3 });

      expect(getRange(2)).toEqual({
        moves: ["10", "20"],
        attacks: ["11"],
      });
    });

    it("can go through units of the player", () => {
      board.addUnit({ position: { row: 0, column: 1 }, player: "human" });
      board.addObstacle({ row: 1, column: 0 });

      expect(getRange(2).moves).toEqual(["02", "11"]);
    });

    it("goes around what blocks the way if there are enough movements", () => {
      board.addObstacle({ row: 0, column: 1 });
      board.addObstacle({ row: 1, column: 1 });
      board.addObstacle({ row: 2, column: 1 });

      expect(getRange(6).moves).not.toContain("01");
      expect(getRange(6).moves).toContain("32");
      expect(getRange(6).moves).not.toContain("02");
    });
  });

  describe("When something is in the way of the soldier", () => {
    const target = { row: 0, column: 2 };
    let unit;

    beforeEach(() => {
      unit = {
        position: { row: 0, column: 0 },
        player: "human",
        movements: 2,
      };
      board.addUnit(unit);
    });

    it.each([
      ["an obstacle", () => board.addObstacle({ row: 0, column: 1 })],
      ...["ai", "neutral"].map((player) => [
        `a unit of ${player}`,
        () => board.addUnit({ position: { row: 0, column: 1 }, player }),
      ]),
    ])("it can't go through %s", (_description, block) => {
      block();

      expect(player.moveSoldier(unit, target)).toEqual([
        { type: "MOVE_REJECTED", player: "human" },
      ]);
      expect(unit.position).toEqual({ row: 0, column: 0 });
    });

    it("it uses the movements of the whole way around", () => {
      board.addObstacle({ row: 0, column: 1 });
      unit.movements = 5;

      player.moveSoldier(unit, target);

      expect(unit.position).toEqual(target);
      expect(unit.movements).toBe(1);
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
});
