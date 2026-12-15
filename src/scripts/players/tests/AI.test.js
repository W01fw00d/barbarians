import { describe, expect, it, vi } from "vitest";
import AI from "../AI.js";

describe("AI", () => {
  describe("When a soldier in a corner of the board moves randomly", () => {
    it.each([
      ["icon00e", ["cell01", "cell10"]],
      ["icon07e", ["cell06", "cell17"]],
      ["icon70e", ["cell60", "cell71"]],
      ["icon77e", ["cell67", "cell76"]],
    ])("%s only tries cells inside of the board", (cell, targets) => {
      const ai = new AI();
      // The soldier never manages to move, so every possible cell is tried
      ai.moveSoldier = vi.fn();

      ai.moveSoldierRandom({ cell, movements: 1 });

      const triedCells = ai.moveSoldier.mock.calls.map(([, target]) => target);
      expect(triedCells.sort()).toEqual(targets);
    });
  });
});
