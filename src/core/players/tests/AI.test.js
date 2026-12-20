import { beforeEach, describe, expect, it, vi } from "vitest";
import Board from "../../board/Board.js";
import { getNeighbours } from "../../board/boardUtils.js";
import Random from "../../game/Random.js";
import AI from "../AI.js";

describe("AI", () => {
  let ai, board, random;

  const createTown = (stats) => ({
    stats: {
      quantity: 1,
      quality: 1,
      quantityUpgradePrice: 1,
      qualityUpgradePrice: 1,
      ...stats,
    },
  });

  beforeEach(() => {
    board = new Board();
    random = { next: vi.fn(() => 0.5) };
    ai = new AI(board, random);
  });

  describe(".chooseMoves", () => {
    beforeEach(() => {
      ai.chooseRandomTarget = vi.fn(() => "target");
    });

    it("chooses a target for each active soldier", () => {
      ai.units.mobs = ["active 1", "lazy", "active 2"];
      random.next
        .mockReturnValueOnce(0.5)
        .mockReturnValueOnce(0.2)
        .mockReturnValueOnce(0.9);

      expect([...ai.chooseMoves()]).toEqual([
        { unit: "active 2", to: "target" },
        { unit: "active 1", to: "target" },
      ]);
    });

    it("doesn't choose the next move until it's asked for", () => {
      ai.units.mobs = ["first", "second"];
      const moves = ai.chooseMoves();

      moves.next();

      expect(ai.chooseRandomTarget).toHaveBeenCalledTimes(1);
    });
  });

  describe(".chooseRandomTarget", () => {
    describe.each([
      [{ row: 0, column: 0 }],
      [{ row: 0, column: 7 }],
      [{ row: 7, column: 0 }],
      [{ row: 7, column: 7 }],
      [{ row: 3, column: 3 }],
    ])("from %o", (position) => {
      const neighbours = getNeighbours(position.row, position.column);

      beforeEach(() => {
        random.next.mockImplementation(new Random(1).next);
      });

      it.each(neighbours)(
        "chooses %o when it's the only empty cell",
        (target) => {
          neighbours
            .filter((cell) => cell !== target)
            .forEach(board.addObstacle);

          expect(ai.chooseRandomTarget({ position })).toEqual(target);
        }
      );

      it("returns null when there aren't empty cells", () => {
        neighbours.forEach(board.addObstacle);

        expect(ai.chooseRandomTarget({ position })).toBe(null);
      });
    });
  });

  describe(".chooseUpgrades", () => {
    it("chooses the upgrades that it can pay", () => {
      const town = createTown({ quantityUpgradePrice: 8 });
      ai.units.towns = [town];
      ai.gold = 5;

      expect([...ai.chooseUpgrades()]).toEqual([{ town, stat: "quality" }]);
    });

    it("takes into account the gold spent on the previous one", () => {
      const town = createTown();
      ai.units.towns = [town];
      ai.gold = 1;

      const upgrades = ai.chooseUpgrades();
      const { value } = upgrades.next();
      ai.upgradeTown(value.town, value.stat);

      expect(value.stat).toBe("quality");
      expect(upgrades.next().done).toBe(true);
    });
  });
});
