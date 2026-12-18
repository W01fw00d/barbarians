import { describe, expect, it } from "vitest";
import IconTemplates from "../IconTemplates.js";

describe("IconTemplates", () => {
  describe(".getIcon", () => {
    const iconTemplates = new IconTemplates();

    it.each([
      ["human", "Town", 1, "icon12A", "town/roman/2"],
      ["ai", "Town", 1, "icon12E", "town/barbarian/2"],
      ["neutral", "Town", 1, "icon12N", "town/nature/free"],
      ["human", "Soldier", 1, "icon12a", "mob/roman/4"],
      ["human", "Soldier", 0, "icon12a", "mob/roman/grey/4"],
      ["ai", "Soldier", 1, "icon12e", "mob/barbarian/4"],
      ["neutral", "Beast", 0, "icon12n", "mob/nature/wolves"],
    ])(
      "for a %s %s with %i movements",
      (player, typeTag, movements, id, image) => {
        const icon = iconTemplates.getIcon({
          player,
          typeTag,
          movements,
          name: "name",
          position: { row: 1, column: 2 },
          strength: 4,
          stats: { quantity: 1, quality: 1 },
        });

        expect(icon).toContain(`id="${id}"`);
        expect(icon).toContain(`src="./src/browser/images/board/${image}.png"`);
      }
    );
  });
});
