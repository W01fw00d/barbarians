import { beforeEach, describe, expect, it, vi } from "vitest";
import Board from "../../board/Board.js";
import Encounter from "../Encounter.js";

const createPlayer = (name) => ({
  name,
  gold: 0,
  units: { mobs: [], towns: [] },
});

describe("Encounter", () => {
  let namesManager, encounter, board;
  let players, enemyPosition, random;

  // Places all the units on the board, and returns the events of the encounters of the given one
  const checkEncounters = (unit) => {
    Object.values(players).forEach(({ units }) =>
      [...units.mobs, ...units.towns].forEach((unit) => board.addUnit(unit))
    );
    return encounter.check(unit, players);
  };

  beforeEach(() => {
    namesManager = { getRandomName: vi.fn(() => "Captured town") };
    board = new Board();
    random = { next: vi.fn(() => 0) };

    encounter = new Encounter(namesManager, board, random);

    players = {
      human: createPlayer("human"),
      ai: createPlayer("ai"),
      neutral: createPlayer("neutral"),
    };
  });

  describe("when unit strength is at least 2 points higher than adversary", () => {
    it("unit shall always kill adversary and gain gold", () => {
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

      const events = checkEncounters(players.human.units.mobs[0]);

      expect(players.human.units.mobs.length).toBe(1);
      expect(players.ai.units.mobs.length).toBe(0);

      const [soldier] = players.human.units.mobs;
      expect(events).toMatchObject([
        {
          type: "UNIT_DIED",
          unit: { player: "ai", position: enemyPosition },
          killer: { player: "human" },
        },
        { type: "GOLD_CHANGED", player: "human", gold: 1 },
        { type: "UNIT_UPDATED", unit: soldier },
      ]);
      expect(soldier.movements).toBe(0);
      expect(board.isEmpty({ row: 1, column: 0 })).toBe(true);

      expect(players.ai.gold).toBe(0);
      expect(players.human.gold).toBe(1);
    });

    it("unit shall always kill neutral adversary", () => {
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

  describe("when there aren't any enemies nearby", () => {
    it.each([2, 1, 0])("a soldier keeps its %i movements", (movements) => {
      players.human.units.mobs.push({
        position: { row: 0, column: 0 },
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        strength: 1,
        movements,
      });
      const [unit] = players.human.units.mobs;

      const events = checkEncounters(unit);

      expect(unit.movements).toBe(movements);
      expect(events).toEqual([{ type: "UNIT_UPDATED", unit }]);
    });
  });

  describe("when the player destroys their own soldier", () => {
    it("is removed, and nobody is its killer", () => {
      const unit = { position: { row: 0, column: 0 }, player: "human" };
      players.human.units.mobs.push(unit);
      board.addUnit(unit);

      const events = encounter.destroyUnit(unit, players);

      expect(players.human.units.mobs).toEqual([]);
      expect(board.isEmpty(unit.position)).toBe(true);
      expect(events).toEqual([{ type: "UNIT_DIED", unit, killer: null }]);
    });
  });

  describe("When human unit is nearby AI town", () => {
    it("AI Town will become human town", () => {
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

      const events = checkEncounters(players.human.units.mobs[0]);

      expect(players.ai.units.towns.length).toBe(0);
      expect(players.human.units.towns.length).toBe(1);
      expect(players.human.units.mobs[0].movements).toBe(0);

      expect(events).toMatchObject([
        {
          type: "TOWN_CAPTURED",
          previousTown: { player: "ai", name: "name" },
          town: { player: "human", name: "Captured town" },
          conqueror: { player: "human" },
        },
        { type: "UNIT_UPDATED" },
      ]);
    });
  });

  describe("When human unit is nearby a Neutral town", () => {
    it("Neutral Town will become human town", () => {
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

      const events = checkEncounters(players.human.units.mobs[0]);

      expect(players.neutral.units.towns.length).toBe(0);
      expect(players.human.units.towns.length).toBe(1);
      expect(players.human.units.mobs[0].movements).toBe(0);

      expect(events).toMatchObject([
        {
          type: "TOWN_CAPTURED",
          previousTown: { player: "neutral", name: "name" },
          town: { player: "human", name: "Captured town" },
          conqueror: { player: "human" },
        },
        { type: "UNIT_UPDATED" },
      ]);
    });
  });

  describe("When AI unit is nearby Human town", () => {
    it("Human Town will become AI town", () => {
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

      const events = checkEncounters(players.ai.units.mobs[0]);

      expect(players.ai.units.towns.length).toBe(1);
      expect(players.human.units.towns.length).toBe(0);

      expect(events).toMatchObject([
        {
          type: "TOWN_CAPTURED",
          previousTown: { player: "human", name: "name" },
          town: { player: "ai", name: "Captured town" },
          conqueror: { player: "ai" },
        },
        { type: "UNIT_UPDATED" },
      ]);
    });
  });
});
