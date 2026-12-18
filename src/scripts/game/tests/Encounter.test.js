import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Board from "../../board/Board.js";
import Encounter from "../Encounter.js";

const createPlayer = () => ({
  gold: 0,
  units: { mobs: [], towns: [] },
  setGold(gold) {
    this.gold = gold;
  },
});

describe("Encounter", () => {
  let iconTemplates, namesManager, soundManager, encounter, board, boardPainter;
  let players, enemyPosition, random;

  // Places all the units on the board, and checks the encounters of the given one
  const checkEncounters = (unit) => {
    Object.values(players).forEach(({ units }) =>
      [...units.mobs, ...units.towns].forEach((unit) => board.addUnit(unit))
    );
    encounter.check(unit, players);
  };

  beforeEach(() => {
    iconTemplates = {
      getAIMob: vi.fn(),
      getHumanMob: vi.fn(),
      getUsedHumanMob: vi.fn(),
    };
    namesManager = { getRandomName: vi.fn(() => "Captured town") };
    soundManager = {
      narrate: vi.fn(() => ({ dead: vi.fn(), conquered: vi.fn() })),
    };
    board = new Board();
    boardPainter = {
      clearCell: vi.fn(),
      paint: vi.fn(),
      repaintTown: vi.fn(),
    };

    random = { next: vi.fn(() => 0) };

    encounter = new Encounter(
      iconTemplates,
      namesManager,
      soundManager,
      board,
      boardPainter,
      random
    );

    players = {
      human: createPlayer(),
      ai: createPlayer(),
      neutral: createPlayer(),
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("when unit strength is at least 2 points higher than adversary", () => {
    it("unit shall always kill adversary and gain gold", () => {
      vi.spyOn(iconTemplates, "getUsedHumanMob").mockReturnValue(
        "Active Human Mob"
      );

      enemyPosition = { row: 1, column: 0 };

      players.human.units.mobs.push({
        position: { row: 0, column: 0 },
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        movements: 3,
        strength: 3,
      });

      players.ai.units.mobs.push({
        position: enemyPosition,
        player: "ai",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Barbarian",
        strength: 1,
      });

      checkEncounters(players.human.units.mobs[0]);

      expect(players.human.units.mobs.length).toBe(1);
      expect(players.ai.units.mobs.length).toBe(0);

      expect(iconTemplates.getUsedHumanMob).toHaveBeenCalled();
      expect(boardPainter.paint).toHaveBeenCalledWith(
        { row: 0, column: 0 },
        "Active Human Mob"
      );
      expect(boardPainter.clearCell).toHaveBeenCalledWith(enemyPosition);
      expect(board.isEmpty({ row: 1, column: 0 })).toBe(true);

      expect(players.ai.gold).toBe(0);
      expect(players.human.gold).toBe(1);
    });

    it("unit shall always kill neutral adversary", () => {
      vi.spyOn(iconTemplates, "getUsedHumanMob");

      enemyPosition = { row: 1, column: 0 };

      players.human.units.mobs.push({
        position: { row: 0, column: 0 },
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        strength: 3,
      });

      players.neutral.units.mobs.push({
        position: enemyPosition,
        player: "neutral",
        name: "name",
        typeTag: "Beast",
        factionTag: "Nature",
        strength: 1,
      });

      checkEncounters(players.human.units.mobs[0]);

      expect(players.human.units.mobs.length).toBe(1);
      expect(players.neutral.units.mobs.length).toBe(0);

      expect(players.human.gold).toBe(0);
    });
  });

  describe("when unit strength is at least 2 points lower that adversary", () => {
    it("unit shall always be killed by adversary", () => {
      vi.spyOn(iconTemplates, "getAIMob");

      enemyPosition = { row: 1, column: 0 };

      players.human.units.mobs.push({
        position: enemyPosition,
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        strength: 1,
      });

      players.ai.units.mobs.push({
        position: { row: 0, column: 0 },
        player: "ai",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Barbarian",
        strength: 3,
      });

      checkEncounters(players.ai.units.mobs[0]);
      expect(players.human.units.mobs.length).toBe(0);
      expect(players.ai.units.mobs.length).toBe(1);

      expect(iconTemplates.getAIMob).toHaveBeenCalled();
      expect(board.isEmpty({ row: 1, column: 0 })).toBe(true);

      expect(players.ai.gold).toBe(1);
      expect(players.human.gold).toBe(0);
    });
  });

  describe("when the difference of strength is lower than 2 points", () => {
    it.each([
      ["equal to", 1, 1, 0.6, "wins"],
      ["equal to", 1, 1, 0.4, "loses"],
      ["1 point higher than", 2, 1, 0.2, "wins"],
      ["1 point higher than", 2, 1, 0.1, "loses"],
      ["1 point lower than", 1, 2, 0.1, "wins"],
      ["1 point lower than", 1, 2, 0.2, "loses"],
    ])(
      "strength %s adversary (%i vs %i): with a luck of %f, unit %s",
      (_description, strength, enemyStrength, luck, result) => {
        random.next.mockReturnValue(luck);

        players.human.units.mobs.push({
          position: { row: 0, column: 0 },
          player: "human",
          name: "name",
          typeTag: "Soldier",
          factionTag: "Roman",
          strength,
        });

        players.ai.units.mobs.push({
          position: { row: 1, column: 0 },
          player: "ai",
          name: "name",
          typeTag: "Soldier",
          factionTag: "Barbarian",
          strength: enemyStrength,
        });

        checkEncounters(players.human.units.mobs[0]);

        const isWinner = result === "wins";
        expect(players.human.units.mobs.length).toBe(isWinner ? 1 : 0);
        expect(players.ai.units.mobs.length).toBe(isWinner ? 0 : 1);
      }
    );
  });

  // changeIcon
  describe("when human unit have movements left and haven´t fought", () => {
    it("HumanMob template shall be used", () => {
      vi.spyOn(iconTemplates, "getHumanMob");

      players.human.units.mobs.push({
        position: { row: 0, column: 0 },
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        strength: 1,
        movements: 1,
      });

      checkEncounters(players.human.units.mobs[0]);

      expect(iconTemplates.getHumanMob).toHaveBeenCalled();
    });
  });

  describe("when human unit have NO movements left", () => {
    it("UsedHumanMob template shall be used", () => {
      vi.spyOn(iconTemplates, "getUsedHumanMob");

      players.human.units.mobs.push({
        position: { row: 0, column: 0 },
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        strength: 1,
        movements: 0,
      });

      checkEncounters(players.human.units.mobs[0]);

      expect(iconTemplates.getUsedHumanMob).toHaveBeenCalled();
    });
  });

  describe("When human unit is nearby AI town", () => {
    it("AI Town will become human town", () => {
      vi.spyOn(iconTemplates, "getUsedHumanMob");
      vi.spyOn(boardPainter, "repaintTown");
      vi.spyOn(namesManager, "getRandomName");

      enemyPosition = { row: 1, column: 0 };

      players.human.units.mobs.push({
        position: { row: 0, column: 0 },
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        movements: 3,
        strength: 3,
      });

      players.ai.units.towns.push({
        position: enemyPosition,
        player: "ai",
        name: "name",
        typeTag: "Town",
        factionTag: "Barbarian",
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      checkEncounters(players.human.units.mobs[0]);

      expect(players.ai.units.towns.length).toBe(0);
      expect(players.human.units.towns.length).toBe(1);

      expect(boardPainter.repaintTown).toHaveBeenCalled();

      // TODO: test/bugfix: when a city is captured, all unit remaining movement points should be set to 0
    });
  });

  describe("When human unit is nearby a Neutral town", () => {
    it("Neutral Town will become human town", () => {
      vi.spyOn(iconTemplates, "getUsedHumanMob");
      vi.spyOn(boardPainter, "repaintTown");
      vi.spyOn(namesManager, "getRandomName");

      enemyPosition = { row: 1, column: 0 };

      players.human.units.mobs.push({
        position: { row: 0, column: 0 },
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        movements: 3,
        strength: 3,
      });

      players.neutral.units.towns.push({
        position: enemyPosition,
        player: "neutral",
        name: "name",
        typeTag: "Town",
        factionTag: "Nature",
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      checkEncounters(players.human.units.mobs[0]);

      expect(players.neutral.units.towns.length).toBe(0);
      expect(players.human.units.towns.length).toBe(1);

      expect(boardPainter.repaintTown).toHaveBeenCalled();
      // TODO: test/bugfix: when a city is captured, all unit remaining movement points should be set to 0
    });
  });

  describe("When AI unit is nearby Human town", () => {
    it("Human Town will become AI town", () => {
      vi.spyOn(boardPainter, "repaintTown");
      vi.spyOn(namesManager, "getRandomName");

      enemyPosition = { row: 1, column: 0 };

      players.ai.units.mobs.push({
        position: { row: 0, column: 0 },
        player: "ai",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Barbarian",
        movements: 3,
        strength: 3,
      });

      players.human.units.towns.push({
        position: enemyPosition,
        player: "human",
        name: "name",
        typeTag: "Town",
        factionTag: "Roman",
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      checkEncounters(players.ai.units.mobs[0]);

      expect(players.ai.units.towns.length).toBe(1);
      expect(players.human.units.towns.length).toBe(0);

      expect(boardPainter.repaintTown).toHaveBeenCalled();
      // TODO: test/bugfix: when a city is captured, all unit remaining movement points should be set to 0
    });
  });
});
