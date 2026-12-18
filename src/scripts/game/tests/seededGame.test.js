import { describe, expect, it, vi } from "vitest";
import Board from "../../board/Board.js";
import BoardManager from "../../board/BoardManager.js";
import MapDesign from "../../board/MapDesign.js";
import AI from "../../players/AI.js";
import Human from "../../players/Human.js";
import Neutral from "../../players/Neutral.js";
import IconTemplates from "../../units/IconTemplates.js";
import NamesManager from "../../units/NamesManager.js";
import UnitFactory from "../../units/UnitFactory.js";
import Encounter from "../Encounter.js";
import Random from "../Random.js";
import TurnManager from "../TurnManager.js";

// Plays some turns where the human does nothing, and returns all the events and the final state of the players
const play = async (seed, turns) => {
  const level = 1;
  const random = new Random(seed);
  const board = new Board();
  const boardPainter = {
    eraseMap: vi.fn(),
    paintCell: vi.fn(),
    paintRow: vi.fn(),
  };
  const events = [];
  const presenter = { present: (newEvents) => events.push(...newEvents) };
  const animationManager = {
    enableAnimations: false,
    sleepHalfStep: () => Promise.resolve(),
    sleepOneStep: () => new Promise((resolve) => setTimeout(resolve, 0)),
  };
  const levelManager = {
    checkEndOfLevelCondition: (_level, _players, callback) => callback(),
  };
  const iconTemplates = new IconTemplates();
  const namesManager = new NamesManager(random);
  const unitFactory = new UnitFactory();
  const encounter = new Encounter(namesManager, board, random);
  const turnManager = new TurnManager(
    encounter,
    levelManager,
    namesManager,
    board,
    boardPainter,
    presenter,
    animationManager,
    unitFactory
  );

  const human = new Human(board);
  const ai = new AI(board, boardPainter, presenter, animationManager, random);
  const players = { human, ai, neutral: new Neutral() };

  new BoardManager(
    board,
    boardPainter,
    { hide: vi.fn(), showGold: vi.fn() },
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

  return {
    events,
    players: Object.values(players).map(({ gold, units }) => ({ gold, units })),
  };
};

describe("A game with a seed", () => {
  it("always has the same events and final state if the player does the same", async () => {
    expect(await play(7, 5)).toEqual(await play(7, 5));
  });

  it("is different with other seed", async () => {
    expect(await play(7, 5)).not.toEqual(await play(8, 5));
  });
});
