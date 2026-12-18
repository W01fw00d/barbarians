import { beforeEach, describe, expect, it, vi } from "vitest";
import Board from "../../board/Board.js";
import Human from "../../players/Human.js";
import UnitFactory from "../../units/UnitFactory.js";
import CommandRunner from "../CommandRunner.js";
import { destroyUnit, endTurn, move, upgrade } from "../commands.js";

describe("CommandRunner", () => {
  let commandRunner, encounter, players, soldier, town, turnManager;

  const getTypes = (events) => events.map(({ type }) => type);

  beforeEach(() => {
    const board = new Board();
    const unitFactory = new UnitFactory();
    soldier = unitFactory.createMob(
      "human",
      "Diana",
      { row: 3, column: 2 },
      { movements: 2, strength: 1 }
    );
    town = unitFactory.createTown("human", "Roma", { row: 0, column: 0 });
    board.addUnit(soldier);
    board.addUnit(town);

    players = { human: new Human(board) };
    encounter = {
      check: vi.fn(() => [{ type: "UNIT_UPDATED" }]),
      destroyUnit: vi.fn(() => [{ type: "UNIT_DIED" }]),
    };
    turnManager = { endTurn: vi.fn(() => [{ type: "AI_TURN_STARTED" }]) };
    commandRunner = new CommandRunner(players, encounter, turnManager);
  });

  it("MOVE moves the soldier and checks its encounters", () => {
    const events = commandRunner.run(move(soldier, { row: 3, column: 0 }));

    expect(soldier).toMatchObject({
      position: { row: 3, column: 0 },
      movements: 0,
    });
    expect(encounter.check).toHaveBeenCalledWith(soldier, players);
    expect(getTypes(events)).toEqual(["UNIT_MOVED", "UNIT_UPDATED"]);
  });

  it.each([
    ["too far", { row: 6, column: 2 }],
    ["its own cell", { row: 3, column: 2 }],
    ["a cell with other unit", { row: 0, column: 0 }],
  ])("MOVE is rejected to %s", (_description, to) => {
    const events = commandRunner.run(move(soldier, to));

    expect(getTypes(events)).toEqual(["MOVE_REJECTED"]);
    expect(soldier.position).toEqual({ row: 3, column: 2 });
    expect(encounter.check).not.toHaveBeenCalled();
  });

  it("UPGRADE improves the strength of a soldier", () => {
    const events = commandRunner.run(upgrade(soldier, "strength"));

    expect(soldier.strength).toBe(2);
    expect(getTypes(events)).toEqual(["GOLD_CHANGED", "SOLDIER_UPGRADED"]);
  });

  it.each(["quantity", "quality"])("UPGRADE improves a town's %s", (stat) => {
    const events = commandRunner.run(upgrade(town, stat));

    expect(town.stats[stat]).toBe(2);
    expect(getTypes(events)).toEqual(["GOLD_CHANGED", "TOWN_UPGRADED"]);
  });

  it("DESTROY_UNIT destroys the soldier", () => {
    const events = commandRunner.run(destroyUnit(soldier));

    expect(encounter.destroyUnit).toHaveBeenCalledWith(soldier, players);
    expect(getTypes(events)).toEqual(["UNIT_DIED"]);
  });

  it("END_TURN returns the events of the turn", () => {
    const events = commandRunner.run(endTurn());

    expect(turnManager.endTurn).toHaveBeenCalledWith(players);
    expect(getTypes(events)).toEqual(["AI_TURN_STARTED"]);
  });
});
