import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import NamesManager from "../NamesManager.js";

describe("NamesManager", () => {
  const romanSoldierNames = ["first", "middle", "last"];
  let namesManager;

  const getNames = (quantity) =>
    Array.from({ length: quantity }, () =>
      namesManager.getRandomName("mob", "human")
    );

  beforeEach(() => {
    namesManager = new NamesManager();
    namesManager.unitNames = { romanSoldierNames: [...romanSoldierNames] };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe(".getRandomName", () => {
    it("returns the chosen name", () => {
      vi.spyOn(Math, "random").mockReturnValue(0);

      expect(namesManager.getRandomName("mob", "human")).toBe("first");
    });

    it("returns a valid name when the last one is chosen", () => {
      vi.spyOn(Math, "random").mockReturnValue(0.99);

      expect(namesManager.getRandomName("mob", "human")).toBe("last");
    });

    it("doesn't repeat names until all of them have been used", () => {
      expect(getNames(3).sort()).toEqual([...romanSoldierNames].sort());
    });

    it("repeats names when all of them have been used", () => {
      getNames(3);

      expect(getNames(3).sort()).toEqual([...romanSoldierNames].sort());
    });
  });
});
