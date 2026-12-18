import { describe, expect, it, vi } from "vitest";
import Board from "../../board/Board.js";
import BoardManager from "../../board/BoardManager.js";
import MapDesign from "../../board/MapDesign.js";
import AI from "../../players/AI.js";
import Neutral from "../../players/Neutral.js";
import Player from "../../players/Player.js";
import IconTemplates from "../../units/IconTemplates.js";
import NamesManager from "../../units/NamesManager.js";
import UnitFactory from "../../units/UnitFactory.js";
import Encounter from "../Encounter.js";
import Random from "../Random.js";
import TurnManager from "../TurnManager.js";

// Plays some turns where the human does nothing, and returns the final state of the players
const play = async (seed, turns) => {
  const level = 1;
  const random = new Random(seed);
  const board = new Board();
  const boardPainter = {
    clearCell: vi.fn(),
    eraseMap: vi.fn(),
    paint: vi.fn(),
    paintCell: vi.fn(),
    paintRow: vi.fn(),
    repaintTown: vi.fn(),
  };
  const animationManager = {
    enableAnimations: false,
    sleepHalfStep: () => Promise.resolve(),
    sleepOneStep: () => new Promise((resolve) => setTimeout(resolve, 0)),
  };
  const soundManager = {
    narrate: () => ({ dead: vi.fn(), conquered: vi.fn() }),
  };
  const levelManager = {
    checkEndOfLevelCondition: (_level, _players, callback) => callback(),
  };
  const iconTemplates = new IconTemplates();
  const namesManager = new NamesManager(random);
  const unitFactory = new UnitFactory();
  const encounter = new Encounter(
    iconTemplates,
    namesManager,
    soundManager,
    board,
    boardPainter,
    random
  );
  const turnManager = new TurnManager(
    encounter,
    levelManager,
    namesManager,
    iconTemplates,
    board,
    boardPainter,
    animationManager,
    unitFactory
  );

  const human = new Player(board, boardPainter, {});
  human.name = "human";
  const ai = new AI(board, boardPainter, animationManager, {}, random);
  // The upgrades still write on the page
  ai.upgradeMode = vi.fn();
  const players = { human, ai, neutral: new Neutral() };

  new BoardManager(
    board,
    boardPainter,
    { hide: vi.fn() },
    new MapDesign(),
    namesManager,
    iconTemplates,
    unitFactory
  ).generate(level, players);

  for (let turn = 0; turn < turns; turn++) {
    await new Promise((resolve) =>
      turnManager.endTurn(level, players, resolve)
    );
  }

  return Object.values(players).map(({ gold, units }) => ({ gold, units }));
};

describe("A game with a seed", () => {
  it("always ends in the same state if the player does the same", async () => {
    expect(await play(7, 5)).toEqual(await play(7, 5));
  });

  it("is different with other seed", async () => {
    expect(await play(7, 5)).not.toEqual(await play(8, 5));
  });
});
