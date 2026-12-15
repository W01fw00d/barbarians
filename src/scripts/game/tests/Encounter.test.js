import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const encounterSource = readFileSync(
  new URL("../Encounter.js", import.meta.url),
  "utf8"
);
const encounterCells = new Map();
const encounterContext = {
  document: {
    getElementById: (id) => {
      if (!encounterCells.has(id)) {
        encounterCells.set(id, { innerHTML: "" });
      }
      return encounterCells.get(id);
    },
  },
  Math,
};
// TODO: remove this when global replaceAt is refactored
runInNewContext(
  "String.prototype.replaceAt = function (index, character) { return this.substr(0, index) + character + this.substr(index + character.length); };",
  encounterContext
);
const Encounter = runInNewContext(
  `${encounterSource}\nEncounter`,
  encounterContext
);

const createPlayer = () => ({
  gold: 0,
  units: { mobs: [], towns: [] },
  setGold(gold) {
    this.gold = gold;
  },
});

const setAdjacentCell = (boardManager, cellId) => {
  boardManager.getCellId.mockImplementation((cell) =>
    cell === "#cell10" ? cellId : undefined
  );
};

describe("Encounter", () => {
  let iconTemplates,
    namesManager,
    soundManager,
    encounter,
    boardManager,
    boardPainter;
  let players, enemyCell;

  beforeEach(() => {
    encounterCells.clear();
    iconTemplates = {
      getAIMob: vi.fn(),
      getHumanMob: vi.fn(),
      getUsedHumanMob: vi.fn(),
    };
    namesManager = { getRandomName: vi.fn(() => "Captured town") };
    soundManager = {
      narrate: vi.fn(() => ({ dead: vi.fn(), conquered: vi.fn() })),
    };
    boardManager = { getCellId: vi.fn() };
    boardPainter = { repaintTown: vi.fn() };

    encounter = new Encounter(
      iconTemplates,
      namesManager,
      soundManager,
      boardManager,
      boardPainter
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

      enemyCell = "icon10e";

      setAdjacentCell(boardManager, enemyCell);

      players.human.units.mobs.push({
        cell: "icon00a",
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        movements: 3,
        strength: 3,
      });

      players.ai.units.mobs.push({
        cell: enemyCell,
        player: "ai",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Barbarian",
        strength: 1,
      });

      encounter.check(players.human.units.mobs[0], players);

      expect(players.human.units.mobs.length).toBe(1);
      expect(players.ai.units.mobs.length).toBe(0);

      expect(iconTemplates.getUsedHumanMob).toHaveBeenCalled();
      expect(encounterCells.get("cell00").innerHTML).toBe("Active Human Mob");
      expect(encounterCells.get("cell10").innerHTML).toBe("");

      expect(players.ai.gold).toBe(0);
      expect(players.human.gold).toBe(1);
    });

    it("unit shall always kill neutral adversary", () => {
      vi.spyOn(iconTemplates, "getUsedHumanMob");

      enemyCell = "icon10n";

      setAdjacentCell(boardManager, enemyCell);

      players.human.units.mobs.push({
        cell: "icon00a",
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        strength: 3,
      });

      players.neutral.units.mobs.push({
        cell: enemyCell,
        player: "neutral",
        name: "name",
        typeTag: "Beast",
        factionTag: "Nature",
        strength: 1,
      });

      encounter.check(players.human.units.mobs[0], players);

      expect(players.human.units.mobs.length).toBe(1);
      expect(players.neutral.units.mobs.length).toBe(0);

      expect(players.human.gold).toBe(0);
    });
  });

  describe("when unit strength is at least 2 points lower that adversary", () => {
    it("unit shall always be killed by adversary", () => {
      vi.spyOn(iconTemplates, "getAIMob");

      enemyCell = "icon10a";

      setAdjacentCell(boardManager, enemyCell);

      players.human.units.mobs.push({
        cell: enemyCell,
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        strength: 1,
      });

      players.ai.units.mobs.push({
        cell: "icon00e",
        player: "ai",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Barbarian",
        strength: 3,
      });

      encounter.check(players.ai.units.mobs[0], players);
      expect(players.human.units.mobs.length).toBe(0);
      expect(players.ai.units.mobs.length).toBe(1);

      expect(iconTemplates.getAIMob).toHaveBeenCalled();

      expect(players.ai.gold).toBe(1);
      expect(players.human.gold).toBe(0);
    });
  });

  describe("when unit strength is equal to adversary strength", () => {
    it("a random number shall be generated", () => {
      vi.spyOn(Math, "random");

      enemyCell = "icon10e";

      setAdjacentCell(boardManager, enemyCell);

      players.human.units.mobs.push({
        cell: "icon00a",
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        strength: 1,
      });

      players.ai.units.mobs.push({
        cell: enemyCell,
        player: "ai",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Barbarian",
        strength: 1,
      });

      encounter.check(players.human.units.mobs[0], players);

      expect(Math.random).toHaveBeenCalled();
    });
  });

  describe("when unit strength is exactly one point higher that adversary strength", () => {
    it("a random number shall be generated", () => {
      vi.spyOn(Math, "random");

      enemyCell = "icon10e";

      setAdjacentCell(boardManager, enemyCell);

      players.human.units.mobs.push({
        cell: "icon00a",
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        strength: 2,
      });

      players.ai.units.mobs.push({
        cell: enemyCell,
        player: "ai",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Barbarian",
        strength: 1,
      });

      encounter.check(players.human.units.mobs[0], players);

      expect(Math.random).toHaveBeenCalled();
    });
  });

  describe("when unit strength is exactly one point lower that adversary strength", () => {
    it("a random number shall be generated", () => {
      vi.spyOn(Math, "random");

      enemyCell = "icon10e";

      setAdjacentCell(boardManager, enemyCell);

      players.human.units.mobs.push({
        cell: "icon00a",
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        strength: 1,
      });

      players.ai.units.mobs.push({
        cell: enemyCell,
        player: "ai",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Barbarian",
        strength: 2,
      });

      encounter.check(players.human.units.mobs[0], players);

      expect(Math.random).toHaveBeenCalled();
    });
  });

  // changeIcon
  describe("when human unit have movements left and haven´t fought", () => {
    it("HumanMob template shall be used", () => {
      vi.spyOn(iconTemplates, "getHumanMob");

      players.human.units.mobs.push({
        cell: "icon00a",
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        strength: 1,
        movements: 1,
      });

      encounter.check(players.human.units.mobs[0], players);

      expect(iconTemplates.getHumanMob).toHaveBeenCalled();
    });
  });

  describe("when human unit have NO movements left", () => {
    it("UsedHumanMob template shall be used", () => {
      vi.spyOn(iconTemplates, "getUsedHumanMob");

      players.human.units.mobs.push({
        cell: "icon00a",
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        strength: 1,
        movements: 0,
      });

      encounter.check(players.human.units.mobs[0], players);

      expect(iconTemplates.getUsedHumanMob).toHaveBeenCalled();
    });
  });

  describe("When human unit is nearby AI town", () => {
    it("AI Town will become human town", () => {
      vi.spyOn(iconTemplates, "getUsedHumanMob");
      vi.spyOn(boardPainter, "repaintTown");
      vi.spyOn(namesManager, "getRandomName");

      enemyCell = "icon10E";

      setAdjacentCell(boardManager, enemyCell);

      players.human.units.mobs.push({
        cell: "icon00a",
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        movements: 3,
        strength: 3,
      });

      players.ai.units.towns.push({
        cell: enemyCell,
        player: "ai",
        name: "name",
        typeTag: "Town",
        factionTag: "Barbarian",
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      encounter.check(players.human.units.mobs[0], players);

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

      enemyCell = "icon10N";

      setAdjacentCell(boardManager, enemyCell);

      players.human.units.mobs.push({
        cell: "icon00a",
        player: "human",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Roman",
        movements: 3,
        strength: 3,
      });

      players.neutral.units.towns.push({
        cell: enemyCell,
        player: "neutral",
        name: "name",
        typeTag: "Town",
        factionTag: "Nature",
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      encounter.check(players.human.units.mobs[0], players);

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

      enemyCell = "icon10A";

      setAdjacentCell(boardManager, enemyCell);

      players.ai.units.mobs.push({
        cell: "icon00e",
        player: "ai",
        name: "name",
        typeTag: "Soldier",
        factionTag: "Barbarian",
        movements: 3,
        strength: 3,
      });

      players.human.units.towns.push({
        cell: enemyCell,
        player: "human",
        name: "name",
        typeTag: "Town",
        factionTag: "Roman",
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      encounter.check(players.ai.units.mobs[0], players);

      expect(players.ai.units.towns.length).toBe(1);
      expect(players.human.units.towns.length).toBe(0);

      expect(boardPainter.repaintTown).toHaveBeenCalled();
      // TODO: test/bugfix: when a city is captured, all unit remaining movement points should be set to 0
    });
  });
});
