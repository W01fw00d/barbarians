import { describe, expect, it } from "vitest";
import { getCellId, getIconId, getPosition, getUnitDomId } from "../domIds.js";

describe("domIds", () => {
  const position = { row: 1, column: 2 };

  it("getCellId returns the id of the cell in a position", () => {
    expect(getCellId(position)).toBe("cell12");
  });

  it.each([
    ["human", "Soldier", "12a"],
    ["human", "Town", "12A"],
    ["ai", "Soldier", "12e"],
    ["ai", "Town", "12E"],
    ["neutral", "Beast", "12n"],
    ["neutral", "Town", "12N"],
  ])("the id of a %s %s is %s", (player, typeTag, id) => {
    const unit = { position, player, typeTag };

    expect(getUnitDomId(unit)).toBe(id);
    expect(getIconId(unit)).toBe(`icon${id}`);
  });

  it.each(["cell12", "icon12a"])("getPosition returns the one of %s", (id) => {
    expect(getPosition(id)).toEqual(position);
  });

  it.each(["obstacle12x", "board", ""])(
    "getPosition returns null for '%s'",
    (id) => {
      expect(getPosition(id)).toBe(null);
    }
  );
});
