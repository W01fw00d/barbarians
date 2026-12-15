import { describe, expect, it } from "vitest";
import getCoordinates from "../getCoordinates.js";

describe("getCoordinates", () => {
  it.each(["cell12", "#cell12", "icon12a"])("returns the ones of %s", (id) => {
    expect(getCoordinates(id)).toEqual({ row: 1, column: 2 });
  });

  it.each(["obstacle12x", "board", ""])("returns null for '%s'", (id) => {
    expect(getCoordinates(id)).toBe(null);
  });
});
