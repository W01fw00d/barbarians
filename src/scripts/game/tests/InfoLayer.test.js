import { beforeEach, describe, expect, it, vi } from "vitest";
import InfoLayer from "../InfoLayer.js";

describe("InfoLayer", () => {
  const stats = { quantity: 1, quality: 1 };
  let painter, infoLayer;

  beforeEach(() => {
    painter = {
      showHumanTownPanel: vi.fn(),
      showAITownPanel: vi.fn(),
      showNeutralTownPanel: vi.fn(),
      showHumanSoldierPanel: vi.fn(),
      showAISoldierPanel: vi.fn(),
      showNeutralSoldierPanel: vi.fn(),
    };
    infoLayer = new InfoLayer(painter);
  });

  it.each([
    ["human", "Town", "showHumanTownPanel", ["name", stats]],
    ["ai", "Town", "showAITownPanel", ["name"]],
    ["neutral", "Town", "showNeutralTownPanel", ["name"]],
    ["human", "Soldier", "showHumanSoldierPanel", ["name", 1, 2]],
    ["ai", "Soldier", "showAISoldierPanel", ["name", 1]],
    ["neutral", "Beast", "showNeutralSoldierPanel", ["name"]],
  ])("The data of a %s %s is shown", (player, typeTag, panel, data) => {
    infoLayer.showUnit({
      player,
      typeTag,
      name: "name",
      stats,
      strength: 1,
      movements: 2,
    });

    Object.entries(painter).forEach(([name, showPanel]) => {
      expect(showPanel.mock.calls).toEqual(name === panel ? [data] : []);
    });
  });
});
