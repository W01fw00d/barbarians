import { beforeEach, describe, expect, it, vi } from "vitest";
import InfoLayer from "../InfoLayer.js";

describe("InfoLayer", () => {
  let detailsPanelPainter, infoLayer, players, presenter;

  beforeEach(() => {
    detailsPanelPainter = {
      showHumanTownPanel: vi.fn(),
      showAITownPanel: vi.fn(),
      showNeutralTownPanel: vi.fn(),
      showHumanSoldierPanel: vi.fn(),
      showAISoldierPanel: vi.fn(),
      showNeutralSoldierPanel: vi.fn(),
    };

    presenter = { present: vi.fn() };
    infoLayer = new InfoLayer(detailsPanelPainter, presenter);

    players = {
      human: { units: { mobs: [], towns: [] } },
      ai: { units: { mobs: [], towns: [] } },
      neutral: { units: { mobs: [], towns: [] } },
    };
  });

  describe("When Roman Town is clicked", () => {
    it("Details Panel will be updated with all its stats", () => {
      const townCellId = "icon00A";

      players.human.units.towns.push({
        position: { row: 0, column: 0 },
        player: "human",
        typeTag: "Town",
        name: "name",
        stats: {
          quantity: 1,
          quality: 1,
        },
        quantityUpgradePrice: 1,
        qualityUpgradePrice: 1,
      });

      const event = {
        target: {
          id: townCellId,
        },
      };

      const result = infoLayer.checkUnitInfo(event, players);

      expect(result.mode).toBe(null);
      expect(result.unit).toBe(null);

      const town = players.human.units.towns[0];
      expect(detailsPanelPainter.showHumanTownPanel).toHaveBeenCalledWith(
        town.name,
        town.stats,
        expect.any(Function)
      );

      const events = [{ type: "TOWN_UPGRADED" }];
      players.human.upgradeTown = vi.fn(() => events);
      detailsPanelPainter.showHumanTownPanel.mock.calls[0][2]("quality");

      expect(players.human.upgradeTown).toHaveBeenCalledWith(town, "quality");
      expect(presenter.present).toHaveBeenCalledWith(events);
    });
  });

  describe("When AI Town is clicked", () => {
    it("Details Panel will be updated with only basic stats", () => {
      const townCellId = "icon00E";

      players.ai.units.towns.push({
        position: { row: 0, column: 0 },
        player: "ai",
        typeTag: "Town",
        name: "name",
      });

      const event = {
        target: {
          id: townCellId,
        },
      };

      const result = infoLayer.checkUnitInfo(event, players);

      expect(result.mode).toBe(null);
      expect(result.unit).toBe(null);

      expect(detailsPanelPainter.showAITownPanel).toHaveBeenCalled();
    });
  });

  describe("When Neutral Town is clicked", () => {
    it("Details Panel will be updated with only basic stats", () => {
      const townCellId = "icon00N";

      players.neutral.units.towns.push({
        position: { row: 0, column: 0 },
        player: "neutral",
        typeTag: "Town",
        name: "name",
      });

      const event = {
        target: {
          id: townCellId,
        },
      };

      const result = infoLayer.checkUnitInfo(event, players);

      expect(result.mode).toBe(null);
      expect(result.unit).toBe(null);

      expect(detailsPanelPainter.showNeutralTownPanel).toHaveBeenCalled();
    });
  });

  describe("When Roman Soldier is clicked", () => {
    it("Details Panel will be updated with all stats and action buttons; and game will enter in move unit mode", () => {
      const townCellId = "icon00a";

      players.human.units.mobs.push({
        position: { row: 0, column: 0 },
        player: "human",
        typeTag: "Soldier",
        strength: 1,
        movements: 3,
      });

      const event = {
        target: {
          id: townCellId,
        },
      };

      const result = infoLayer.checkUnitInfo(event, players);

      expect(result.mode).toBe("move");
      expect(result.unit).toBe(players.human.units.mobs[0]);

      expect(detailsPanelPainter.showHumanSoldierPanel).toHaveBeenCalled();
    });
  });

  describe("When AI Soldier is clicked", () => {
    it("Details Panel will be updated with basic stats", () => {
      const townCellId = "icon00e";

      players.ai.units.mobs.push({
        position: { row: 0, column: 0 },
        player: "ai",
        typeTag: "Soldier",
      });

      const event = {
        target: {
          id: townCellId,
        },
      };

      const result = infoLayer.checkUnitInfo(event, players);

      expect(result.mode).toBe(null);
      expect(result.unit).toBe(null);

      expect(detailsPanelPainter.showAISoldierPanel).toHaveBeenCalled();
    });
  });

  describe("When Neutral Soldier is clicked", () => {
    it("Details Panel will be updated with basic stats", () => {
      const townCellId = "icon00n";

      players.neutral.units.mobs.push({
        position: { row: 0, column: 0 },
        player: "neutral",
        typeTag: "Beast",
      });

      const event = {
        target: {
          id: townCellId,
        },
      };

      const result = infoLayer.checkUnitInfo(event, players);

      expect(result.mode).toBe(null);
      expect(result.unit).toBe(null);

      expect(detailsPanelPainter.showNeutralSoldierPanel).toHaveBeenCalled();
    });
  });
});
