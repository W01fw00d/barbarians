import { describe, expect, it } from "vitest";
import Board from "../../board/Board.js";
import LevelLoader from "../../board/LevelLoader.js";
import MapDesign from "../../board/MapDesign.js";
import AI from "../../players/AI.js";
import Human from "../../players/Human.js";
import Neutral from "../../players/Neutral.js";
import NamesManager from "../../units/NamesManager.js";
import UnitFactory from "../../units/UnitFactory.js";
import Encounter from "../Encounter.js";
import Random from "../Random.js";
import TurnManager from "../TurnManager.js";

// Plays some turns where the human does nothing, and returns all the events and the final state of the players
const play = (seed, turns) => {
  const level = 1;
  const random = new Random(seed);
  const board = new Board();
  const namesManager = new NamesManager(random);
  const unitFactory = new UnitFactory();
  const encounter = new Encounter(namesManager, board, random);
  const turnManager = new TurnManager(
    encounter,
    namesManager,
    board,
    unitFactory
  );

  const human = new Human(board);
  const ai = new AI(board, random);
  const players = { human, ai, neutral: new Neutral() };

  const levelLoader = new LevelLoader(
    board,
    new MapDesign(),
    namesManager,
    unitFactory
  );
  const levelEvents = levelLoader.load(level, players);

  const events = [
    levelEvents,
    ...Array.from({ length: turns }, () => turnManager.endTurn(players)),
  ];

  return {
    events,
    players: Object.values(players).map(({ gold, units }) => ({ gold, units })),
  };
};

describe("A game with a seed", () => {
  it("always has the same events and final state if the player does the same", () => {
    expect(play(7, 5)).toEqual(play(7, 5));
  });

  it("is different with other seed", () => {
    expect(play(7, 5)).not.toEqual(play(8, 5));
  });
});
