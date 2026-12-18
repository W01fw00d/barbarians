import { beforeEach, describe, expect, it } from "vitest";
import UnitFactory from "../UnitFactory.js";

describe("UnitFactory", () => {
  const position = { row: 1, column: 2 };
  let unitFactory;

  beforeEach(() => {
    unitFactory = new UnitFactory();
  });

  it("gives a different id to each unit", () => {
    const stats = { movements: 1, strength: 1 };
    const ids = [
      unitFactory.createTown("ai", "name", position),
      unitFactory.createMob("ai", "name", position, stats),
      unitFactory.createMob("ai", "name", position, stats),
    ].map(({ id }) => id);

    expect(new Set(ids).size).toBe(3);
  });

  it("doesn't share the position with the object it receives", () => {
    const town = unitFactory.createTown("ai", "name", position);

    expect(town.position).toEqual(position);
    expect(town.position).not.toBe(position);
  });
});
