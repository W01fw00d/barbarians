import { beforeEach, describe, expect, it, vi } from "vitest";
import Board from "../Board.js";
import BoardManager from "../BoardManager.js";
import { createPlayersFixture } from "./fixtures/players.js";

describe("BoardManager", () => {
  let board, namesManager, iconTemplates, boardManager, players;

  beforeEach(() => {
    board = new Board();
    const boardPainter = { paintCell: vi.fn() };
    const detailsPanelPainter = {};
    const mapDesign = {};
    namesManager = { getRandomName: vi.fn() };
    iconTemplates = {
      getNeutralTown: vi.fn(),
      getHumanTown: vi.fn(),
      getAITown: vi.fn(),
      getNeutralMob: vi.fn(),
      getStarterHumanMob: vi.fn(),
      getStarterAIMob: vi.fn(),
    };

    boardManager = new BoardManager(
      board,
      boardPainter,
      detailsPanelPainter,
      mapDesign,
      namesManager,
      iconTemplates
    );

    players = createPlayersFixture();
  });

  describe(".generateCell", () => {
    it("when cell is N, a Neutral Town shall be created", () => {
      const cell = "N";
      const id = "11N";
      const resultObject = {
        cell: "icon" + id,
        player: "neutral",
        name: "Free Town",
        typeTag: "Town",
        factionTag: "Nature",
        stats: {
          quantity: 1,
          quality: 1,
          quantityUpgradePrice: 1,
          qualityUpgradePrice: 1,
        },
      };

      vi.spyOn(iconTemplates, "getNeutralTown");

      boardManager.generateCell(players, cell, 1, 1);
      expect(iconTemplates.getNeutralTown).toHaveBeenCalledWith(id);
      expect(players.neutral.units.towns[0]).toEqual(resultObject);
      expect(board.getUnit({ row: 1, column: 1 })).toBe(
        players.neutral.units.towns[0]
      );
    });

    it("when cell is A, a Roman Human Town shall be created", () => {
      const cell = "A";
      const id = "11A";
      const name = "Test Human Town";
      const player = "human";
      const resultObject = {
        cell: "icon" + id,
        player: player,
        name: name,
        typeTag: "Town",
        factionTag: "Roman",
        stats: {
          quantity: 1,
          quality: 1,
          quantityUpgradePrice: 1,
          qualityUpgradePrice: 1,
        },
      };

      vi.spyOn(namesManager, "getRandomName").mockReturnValue(name);
      vi.spyOn(iconTemplates, "getHumanTown");

      boardManager.generateCell(players, cell, 1, 1);
      expect(namesManager.getRandomName).toHaveBeenCalledWith("town", player);
      expect(iconTemplates.getHumanTown).toHaveBeenCalledWith(id, name);
      expect(players.human.units.towns[0]).toEqual(resultObject);
      expect(board.getUnit({ row: 1, column: 1 })).toBe(
        players.human.units.towns[0]
      );
    });

    it("when cell is E, a Barbarian AI Town shall be created", () => {
      const cell = "E";
      const id = "11E";
      const name = "Test Barbarian Town";
      const player = "ai";
      const resultObject = {
        cell: "icon" + id,
        player: player,
        name: name,
        typeTag: "Town",
        factionTag: "Barbarian",
        stats: {
          quantity: 1,
          quality: 1,
          quantityUpgradePrice: 1,
          qualityUpgradePrice: 1,
        },
      };

      vi.spyOn(namesManager, "getRandomName").mockReturnValue(name);
      vi.spyOn(iconTemplates, "getAITown");

      boardManager.generateCell(players, cell, 1, 1);
      expect(namesManager.getRandomName).toHaveBeenCalledWith("town", player);
      expect(iconTemplates.getAITown).toHaveBeenCalledWith(id, name);
      expect(players.ai.units.towns[0]).toEqual(resultObject);
      expect(board.getUnit({ row: 1, column: 1 })).toBe(
        players.ai.units.towns[0]
      );
    });

    it("when cell is n, a Neutral Wolf Pack shall be created", () => {
      const cell = "n";
      const id = "11n";
      const resultObject = {
        cell: "icon" + id,
        player: "neutral",
        name: "Wolf",
        typeTag: "Beast",
        factionTag: "Nature",
        totalMovements: 0,
        movements: 0,
        strength: 1,
      };

      vi.spyOn(iconTemplates, "getNeutralMob");

      boardManager.generateCell(players, cell, 1, 1);
      expect(iconTemplates.getNeutralMob).toHaveBeenCalledWith(id);
      expect(players.neutral.units.mobs[0]).toEqual(resultObject);
      expect(board.getUnit({ row: 1, column: 1 })).toBe(
        players.neutral.units.mobs[0]
      );
    });

    it("when cell is a, a Roman Human Soldier shall be created", () => {
      const cell = "a";
      const id = "11a";
      const player = "human";
      const name = "Test Human Soldier";
      const resultObject = {
        cell: "icon" + id,
        player: player,
        name: name,
        typeTag: "Soldier",
        factionTag: "Roman",
        totalMovements: 2,
        movements: 2,
        strength: 1,
      };

      vi.spyOn(namesManager, "getRandomName").mockReturnValue(name);
      vi.spyOn(iconTemplates, "getStarterHumanMob");

      boardManager.generateCell(players, cell, 1, 1);
      expect(namesManager.getRandomName).toHaveBeenCalledWith("mob", player);
      expect(iconTemplates.getStarterHumanMob).toHaveBeenCalledWith(id, name);
      expect(players.human.units.mobs[0]).toEqual(resultObject);
      expect(board.getUnit({ row: 1, column: 1 })).toBe(
        players.human.units.mobs[0]
      );
    });

    it("when cell is e, a Barbarian AI Soldier shall be created", () => {
      const cell = "e";
      const id = "11e";
      const player = "ai";
      const name = null;
      const resultObject = {
        cell: "icon" + id,
        player: player,
        name: name,
        typeTag: "Soldier",
        factionTag: "Barbarian",
        totalMovements: 1,
        movements: 1,
        strength: 1,
      };

      vi.spyOn(iconTemplates, "getStarterAIMob");

      boardManager.generateCell(players, cell, 1, 1);
      expect(iconTemplates.getStarterAIMob).toHaveBeenCalledWith(id, name);
      expect(players.ai.units.mobs[0]).toEqual(resultObject);
      expect(board.getUnit({ row: 1, column: 1 })).toBe(
        players.ai.units.mobs[0]
      );
    });

    it.each(["x", "I", "X", "D", "V"])(
      "when cell is %s, an obstacle shall be created",
      (cell) => {
        boardManager.generateCell(players, cell, 1, 1);

        expect(board.isEmpty({ row: 1, column: 1 })).toBe(false);
        expect(board.getUnit({ row: 1, column: 1 })).toBe(undefined);
      }
    );

    it("when cell is a blank space, it shall be empty", () => {
      boardManager.generateCell(players, " ", 1, 1);

      expect(board.isEmpty({ row: 1, column: 1 })).toBe(true);
    });
  });
});
