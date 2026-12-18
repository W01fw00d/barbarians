import { beforeEach, describe, expect, it, vi } from "vitest";
import AI from "../../players/AI.js";
import Human from "../../players/Human.js";
import Neutral from "../../players/Neutral.js";
import UnitFactory from "../../units/UnitFactory.js";
import Board from "../Board.js";
import LevelLoader from "../LevelLoader.js";
import MapDesign from "../MapDesign.js";

describe("LevelLoader", () => {
  const position = { row: 1, column: 1 };
  const stats = {
    quantity: 1,
    quality: 1,
    quantityUpgradePrice: 1,
    qualityUpgradePrice: 1,
  };
  let board, levelLoader, mapDesign, namesManager, players;

  beforeEach(() => {
    board = new Board();
    mapDesign = new MapDesign();
    namesManager = { getRandomName: vi.fn(() => "Random Name") };
    levelLoader = new LevelLoader(
      board,
      mapDesign,
      namesManager,
      new UnitFactory()
    );
    players = {
      human: new Human(board),
      ai: new AI(board),
      neutral: new Neutral(),
    };
  });

  describe(".loadCell", () => {
    it.each([
      ["N", "neutral", "towns", "Free Town", "Town", { stats }],
      ["A", "human", "towns", "Random Name", "Town", { stats }],
      ["E", "ai", "towns", "Random Name", "Town", { stats }],
      ["n", "neutral", "mobs", "Wolf", "Beast", { movements: 0, strength: 1 }],
      [
        "a",
        "human",
        "mobs",
        "Random Name",
        "Soldier",
        { movements: 2, strength: 1 },
      ],
      ["e", "ai", "mobs", null, "Soldier", { movements: 1, strength: 1 }],
    ])(
      "when cell is %s, a unit of the %s player shall be added to its %s",
      (cell, player, list, name, typeTag, data) => {
        levelLoader.loadCell(players, cell, position);

        const [unit] = players[player].units[list];
        expect(unit).toMatchObject({
          player,
          name,
          typeTag,
          position,
          ...data,
        });
        expect(board.getUnit(position)).toBe(unit);
      }
    );

    it.each([
      ["A", "town", "human"],
      ["E", "town", "ai"],
      ["a", "mob", "human"],
    ])("when cell is %s, the name is from its list", (cell, type, player) => {
      levelLoader.loadCell(players, cell, position);

      expect(namesManager.getRandomName).toHaveBeenCalledWith(type, player);
    });

    it.each(["x", "I", "X", "D", "V"])(
      "when cell is %s, an obstacle shall be created",
      (cell) => {
        levelLoader.loadCell(players, cell, position);

        expect(board.isEmpty(position)).toBe(false);
        expect(board.getUnit(position)).toBe(undefined);
      }
    );

    it("when cell is a blank space, it shall be empty", () => {
      levelLoader.loadCell(players, " ", position);

      expect(board.isEmpty(position)).toBe(true);
    });
  });

  describe(".load", () => {
    beforeEach(() => {
      mapDesign.blueprints = [["xA", "e "], ["  "]];
    });

    it("creates the level, and returns an event with how it starts", () => {
      const events = levelLoader.load(0, players);

      const [town] = players.human.units.towns;
      const [soldier] = players.ai.units.mobs;
      expect(town.position).toEqual({ row: 0, column: 1 });
      expect(soldier.position).toEqual({ row: 1, column: 0 });
      expect(events).toEqual([
        {
          type: "LEVEL_STARTED",
          design: ["xA", "e "],
          units: [town, soldier],
          gold: 1,
        },
      ]);
    });

    it("removes everything from the previous level", () => {
      levelLoader.load(0, players);
      players.human.gold = 10;

      const [{ units, gold }] = levelLoader.load(1, players);

      expect(units).toEqual([]);
      expect(gold).toBe(1);
      expect(players.human.units.towns).toEqual([]);
      expect(board.isEmpty({ row: 0, column: 0 })).toBe(true);
      expect(board.isEmpty({ row: 0, column: 1 })).toBe(true);
    });
  });
});
