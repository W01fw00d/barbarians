import { describe, expect, it } from "vitest";
import getDefeatedPlayer from "../getDefeatedPlayer.js";

describe("getDefeatedPlayer", () => {
  const getPlayers = (humanMobs, humanTowns, aiMobs, aiTowns) => ({
    human: {
      units: { mobs: Array(humanMobs), towns: Array(humanTowns) },
    },
    ai: { units: { mobs: Array(aiMobs), towns: Array(aiTowns) } },
  });

  it.each([
    ["nobody, if both have soldiers", [1, 1, 1, 0], null],
    ["the human, without soldiers", [0, 1, 1, 1], "human"],
    ["the human, without towns", [1, 0, 1, 1], "human"],
    ["the human, if both lose their soldiers", [0, 1, 0, 1], "human"],
    ["the AI, without soldiers", [1, 1, 0, 1], "ai"],
  ])("is %s", (_description, units, expected) => {
    expect(getDefeatedPlayer(getPlayers(...units))).toBe(expected);
  });
});
