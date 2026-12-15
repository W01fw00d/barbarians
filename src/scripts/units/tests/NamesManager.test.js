import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import NamesManager from "../NamesManager.js";

describe("NamesManager", () => {
  let namesManager;

  beforeEach(() => {
    namesManager = new NamesManager();
    namesManager.unitNames = {
      romanSoldierNames: ["first", "middle", "last"],
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe(".getRandomName", () => {
    it("returns the chosen name and removes it from the available ones", () => {
      vi.spyOn(Math, "random").mockReturnValue(0);

      expect(namesManager.getRandomName("mob", "human")).toBe("first");
      expect(namesManager.unitNames.romanSoldierNames).toEqual([
        "middle",
        "last",
      ]);
    });

    it("returns a valid name when the last one is chosen", () => {
      vi.spyOn(Math, "random").mockReturnValue(0.99);

      expect(namesManager.getRandomName("mob", "human")).toBe("last");
    });
  });
});
