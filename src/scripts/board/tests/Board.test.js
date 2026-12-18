import { beforeEach, describe, expect, it } from "vitest";
import Board from "../Board.js";

describe("Board", () => {
  const cell = { row: 1, column: 2 };
  let board, unit;

  beforeEach(() => {
    board = new Board();
    unit = { position: { row: 1, column: 2 } };
  });

  it("starts empty", () => {
    expect(board.isEmpty(cell)).toBe(true);
    expect(board.getUnit(cell)).toBe(undefined);
  });

  it("stores units by their position", () => {
    board.addUnit(unit);

    expect(board.isEmpty(cell)).toBe(false);
    expect(board.getUnit(cell)).toBe(unit);
    expect(board.hasUnit(unit)).toBe(true);
  });

  it("obstacles occupy their cell, but they aren't units", () => {
    board.addObstacle(cell);

    expect(board.isEmpty(cell)).toBe(false);
    expect(board.getUnit(cell)).toBe(undefined);
  });

  it("removes units", () => {
    board.addUnit(unit);
    board.removeUnit(unit);

    expect(board.isEmpty(cell)).toBe(true);
    expect(board.hasUnit(unit)).toBe(false);
  });

  it("doesn't remove other unit that is on the same cell", () => {
    board.addUnit(unit);
    board.removeUnit({ position: { row: 1, column: 2 } });

    expect(board.getUnit(cell)).toBe(unit);
  });

  it("moves units, updating their position", () => {
    board.addUnit(unit);
    board.moveUnit(unit, { row: 3, column: 4 });

    expect(unit.position).toEqual({ row: 3, column: 4 });
    expect(board.getUnit({ row: 3, column: 4 })).toBe(unit);
    expect(board.isEmpty(cell)).toBe(true);
  });

  it("removes everything when it's reset", () => {
    board.addUnit(unit);
    board.addObstacle({ row: 3, column: 3 });
    board.reset();

    expect(board.isEmpty(cell)).toBe(true);
    expect(board.isEmpty({ row: 3, column: 3 })).toBe(true);
  });
});
