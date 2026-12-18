import { describe, expect, it, vi } from "vitest";
import Random from "../../game/Random.js";
import AI from "../AI.js";

describe("AI", () => {
  describe("When a soldier in a corner of the board moves randomly", () => {
    it.each([
      [
        { row: 0, column: 0 },
        [
          { row: 0, column: 1 },
          { row: 1, column: 0 },
        ],
      ],
      [
        { row: 0, column: 7 },
        [
          { row: 0, column: 6 },
          { row: 1, column: 7 },
        ],
      ],
      [
        { row: 7, column: 0 },
        [
          { row: 6, column: 0 },
          { row: 7, column: 1 },
        ],
      ],
      [
        { row: 7, column: 7 },
        [
          { row: 6, column: 7 },
          { row: 7, column: 6 },
        ],
      ],
    ])("%o only tries cells inside of the board", (position, targets) => {
      const ai = new AI(null, null, null, null, new Random(1));
      // The soldier never manages to move, so every possible cell is tried
      ai.moveSoldier = vi.fn(() => []);

      ai.moveSoldierRandom({ position, movements: 1 });

      const triedCells = ai.moveSoldier.mock.calls.map(([, target]) => target);
      expect(triedCells).toHaveLength(targets.length);
      expect(triedCells).toEqual(expect.arrayContaining(targets));
    });
  });
});
