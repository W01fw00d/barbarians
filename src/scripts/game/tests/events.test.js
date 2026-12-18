import { describe, expect, it } from "vitest";
import { unitMoved } from "../events.js";

describe("events", () => {
  it("keep the state of the unit when they happened", () => {
    const unit = { position: { row: 0, column: 1 }, movements: 2 };
    const event = unitMoved(unit, { row: 0, column: 0 });

    unit.position.row = 5;
    unit.movements = 0;

    expect(event.unit).toEqual({
      position: { row: 0, column: 1 },
      movements: 2,
    });
  });
});
