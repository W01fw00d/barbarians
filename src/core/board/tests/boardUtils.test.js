import { describe, expect, it } from "vitest";
import { getNeighbours } from "../boardUtils.js";

describe("getNeighbours", () => {
  const getCells = (row, column) =>
    getNeighbours(row, column).map((cell) => `${cell.row},${cell.column}`);

  it("returns bottom, right, top and left cells, in that order", () => {
    expect(getCells(3, 3)).toEqual(["4,3", "3,4", "2,3", "3,2"]);
  });

  it.each([
    ["top", 0, 3, ["1,3", "0,4", "0,2"]],
    ["right", 3, 7, ["4,7", "2,7", "3,6"]],
    ["bottom", 7, 3, ["7,4", "6,3", "7,2"]],
    ["left", 3, 0, ["4,0", "3,1", "2,0"]],
  ])("skips the cell outside of the %s edge", (_edge, row, column, cells) => {
    expect(getCells(row, column)).toEqual(cells);
  });

  it.each([
    ["top left", 0, 0, ["1,0", "0,1"]],
    ["top right", 0, 7, ["1,7", "0,6"]],
    ["bottom left", 7, 0, ["7,1", "6,0"]],
    ["bottom right", 7, 7, ["6,7", "7,6"]],
  ])("skips both cells outside of the %s corner", (_, row, column, cells) => {
    expect(getCells(row, column)).toEqual(cells);
  });
});
