import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Presenter from "../Presenter.js";

describe("Presenter", () => {
  const position = { row: 1, column: 2 };
  const from = { row: 0, column: 2 };
  let boardPainter, browserUtils, detailsPanelPainter, narration, presenter;

  const createSoldier = (player, movements = 1) => ({
    player,
    name: "name",
    position,
    movements,
    strength: 4,
  });

  const createTown = (player) => ({
    player,
    name: "new name",
    position,
    stats: { quantity: 2, quality: 3 },
  });

  beforeEach(() => {
    boardPainter = {
      clearCell: vi.fn(),
      paintLevel: vi.fn(),
      paintUnit: vi.fn(),
      repaintMob: vi.fn(),
      repaintTown: vi.fn(),
      highlightUnit: vi.fn(),
      clearHighlight: vi.fn(),
    };
    detailsPanelPainter = {
      showGold: vi.fn(),
      updateStrength: vi.fn(),
      updateTownStats: vi.fn(),
    };
    narration = { dead: vi.fn(), conquered: vi.fn() };
    browserUtils = { showMessage: vi.fn() };

    presenter = new Presenter(
      boardPainter,
      detailsPanelPainter,
      { narrate: () => narration },
      browserUtils,
      true
    );
  });

  it("LEVEL_STARTED paints the board and shows the gold", () => {
    const design = ["xa"];
    const units = [createSoldier("human")];
    presenter.present([{ type: "LEVEL_STARTED", design, units, gold: 1 }]);

    expect(boardPainter.paintLevel).toHaveBeenCalledWith(design, units);
    expect(detailsPanelPainter.showGold).toHaveBeenCalledWith(1);
  });

  it.each(["UNIT_SPAWNED", "UNIT_UPDATED"])("%s paints the unit", (type) => {
    const unit = createSoldier("human");
    presenter.present([{ type, unit }]);

    expect(boardPainter.paintUnit).toHaveBeenCalledWith(unit);
  });

  it("UNIT_MOVED clears the previous cell and paints the new one", () => {
    const unit = createSoldier("human");
    presenter.present([{ type: "UNIT_MOVED", unit, from }]);

    expect(boardPainter.clearCell).toHaveBeenCalledWith(from);
    expect(boardPainter.paintUnit).toHaveBeenCalledWith(unit);
  });

  it("UNIT_DIED clears the cell and narrates who the killer was", () => {
    const unit = createSoldier("ai");
    const killer = createSoldier("human");

    presenter.present([{ type: "UNIT_DIED", unit, killer }]);

    expect(boardPainter.clearCell).toHaveBeenCalledWith(position);
    expect(narration.dead).toHaveBeenCalledWith(killer, unit);
  });

  it("UNIT_DIED isn't narrated if there's no killer", () => {
    presenter.present([
      { type: "UNIT_DIED", unit: createSoldier("human"), killer: null },
    ]);

    expect(boardPainter.clearCell).toHaveBeenCalledWith(position);
    expect(narration.dead).not.toHaveBeenCalled();
  });

  it.each([
    ["human", ". quantity: [2]. quality: [3]"],
    ["ai", ""],
  ])("TOWN_CAPTURED by %s repaints and narrates it", (player, title) => {
    const previousTown = { ...createTown("neutral"), name: "old name" };
    const town = createTown(player);
    const conqueror = createSoldier(player);

    presenter.present([
      { type: "TOWN_CAPTURED", previousTown, town, conqueror },
    ]);

    expect(boardPainter.repaintTown).toHaveBeenCalledWith(town, title);
    expect(narration.conquered).toHaveBeenCalledWith(
      conqueror,
      previousTown,
      "new name"
    );
  });

  it("TOWN_UPGRADED updates the panel and the town of the human", () => {
    const town = createTown("human");

    presenter.present([{ type: "TOWN_UPGRADED", town }]);

    expect(detailsPanelPainter.updateTownStats).toHaveBeenCalledWith(
      town.stats
    );
    expect(boardPainter.repaintTown).toHaveBeenCalledWith(
      town,
      " 👥 Quantity: [2], 💪 Quality: [3]"
    );
  });

  it("TOWN_UPGRADED doesn't show the stats of the AI towns", () => {
    const town = createTown("ai");

    presenter.present([{ type: "TOWN_UPGRADED", town }]);

    expect(detailsPanelPainter.updateTownStats).not.toHaveBeenCalled();
    expect(boardPainter.repaintTown).toHaveBeenCalledWith(town, "");
  });

  it("SOLDIER_UPGRADED updates the panel and the soldier", () => {
    const unit = createSoldier("human");

    presenter.present([{ type: "SOLDIER_UPGRADED", unit }]);

    expect(detailsPanelPainter.updateStrength).toHaveBeenCalledWith(4);
    expect(boardPainter.repaintMob).toHaveBeenCalledWith(
      unit,
      " | 🦶 Moves: [1] | 💪 Strength: [4]"
    );
  });

  it.each([
    ["MOVE_REJECTED", "Invalid movement"],
    ["UPGRADE_REJECTED", "You don't have enough 💰!"],
  ])("%s shows a message only to the human", (type, message) => {
    presenter.present([{ type, player: "ai" }]);
    expect(browserUtils.showMessage).not.toHaveBeenCalled();

    presenter.present([{ type, player: "human" }]);
    expect(browserUtils.showMessage).toHaveBeenCalledWith(message);
  });

  it("GOLD_CHANGED only shows the gold of the human", () => {
    presenter.present([
      { type: "GOLD_CHANGED", player: "human", gold: 4 },
      { type: "GOLD_CHANGED", player: "ai", gold: 7 },
    ]);

    expect(detailsPanelPainter.showGold.mock.calls).toEqual([[4]]);
  });

  describe(".play", () => {
    const soldier = { ...createSoldier("ai"), typeTag: "Soldier" };
    const town = { ...createTown("human"), typeTag: "Town" };
    const gold = (amount) => ({
      type: "GOLD_CHANGED",
      player: "human",
      gold: amount,
    });
    const getShownGold = () =>
      detailsPanelPainter.showGold.mock.calls.map(([amount]) => amount);

    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("waits while the units are active", async () => {
      const onEnd = vi.fn();
      presenter
        .play([
          { type: "UNIT_ACTION_STARTED", unit: town },
          gold(1),
          { type: "UNIT_ACTION_ENDED", unit: town },
          { type: "AI_TURN_STARTED" },
          { type: "UNIT_ACTION_STARTED", unit: soldier },
          gold(2),
          { type: "UNIT_ACTION_ENDED", unit: soldier },
          gold(3),
        ])
        .then(onEnd);

      expect(boardPainter.highlightUnit).toHaveBeenCalledWith(town);
      expect(getShownGold()).toEqual([]);

      await vi.advanceTimersByTimeAsync(1000);
      expect(getShownGold()).toEqual([1]);
      expect(boardPainter.clearHighlight).toHaveBeenCalledTimes(1);
      expect(boardPainter.highlightUnit).not.toHaveBeenCalledWith(soldier);

      await vi.advanceTimersByTimeAsync(2000);
      expect(boardPainter.highlightUnit).toHaveBeenCalledWith(soldier);
      expect(getShownGold()).toEqual([1]);

      await vi.advanceTimersByTimeAsync(1000);
      expect(getShownGold()).toEqual([1, 2]);
      expect(onEnd).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(1000);
      expect(getShownGold()).toEqual([1, 2, 3]);
      expect(onEnd).toHaveBeenCalled();
    });

    it("doesn't wait or select units if the animations are disabled", async () => {
      presenter.enableAnimations = false;

      await presenter.play([
        { type: "AI_TURN_STARTED" },
        { type: "UNIT_ACTION_STARTED", unit: soldier },
        gold(1),
        { type: "UNIT_ACTION_ENDED", unit: soldier },
      ]);

      expect(getShownGold()).toEqual([1]);
      expect(boardPainter.highlightUnit).not.toHaveBeenCalled();
    });
  });
});
