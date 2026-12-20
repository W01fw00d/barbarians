/// <reference types="cypress" />

import { start, click, endTurn } from "../../utils/ui.js";

context("Units movements", () => {
  it("User moves soldier 2 steps and cannot move anymore; then next turn user moves it 2 steps again", () => {
    start();

    click("#icon32a");
    cy.get("#movement").should("contain", "Movements left: [2]");
    click("#cell30");

    click('#icon30a[src="./src/browser/images/board/mob/roman/grey/1.png"]');
    cy.get("#movement").should("contain", "Movements left: [0]");
    click("#cell32");

    cy.get(
      '#icon30a[src="./src/browser/images/board/mob/roman/grey/1.png"]'
    ).should("exist");

    endTurn();
    click('#icon30a[src="./src/browser/images/board/mob/roman/1.png"]');
    cy.get("#movement").should("contain", "Movements left: [2]");
    click("#cell32");

    cy.get(
      '#icon32a[src="./src/browser/images/board/mob/roman/grey/1.png"]'
    ).should("exist");
  });

  it("User moves soldier 1 step and then move it 1 step again; after that, it cannot be moved anymore", () => {
    start();

    click("#icon32a");
    click("#cell31");

    click('#icon31a[src="./src/browser/images/board/mob/roman/1.png"]');
    cy.get("#movement").should("contain", "Movements left: [1]");
    click("#cell30");

    click('#icon30a[src="./src/browser/images/board/mob/roman/grey/1.png"]');
    cy.get("#movement").should("contain", "Movements left: [0]");
    click("#cell31");
    cy.get(
      '#icon30a[src="./src/browser/images/board/mob/roman/grey/1.png"]'
    ).should("exist");
  });

  it("User cannot move soldier more than 2 steps", () => {
    start();

    click("#icon32a");
    click("#cell62");

    cy.get('#icon32a[src="./src/browser/images/board/mob/roman/1.png"]').should(
      "exist"
    );
    cy.get("#movement").should("contain", "Movements left: [2]");
  });

  it("User cannot move soldier into an obstacle", () => {
    start();

    click("#icon32a");
    click("#cell33");

    cy.get('#icon32a[src="./src/browser/images/board/mob/roman/1.png"]').should(
      "exist"
    );
    cy.get("#movement").should("contain", "Movements left: [2]");
  });

  // A soldier on top of other unit would hide it, and one on a mountain would replace it, so there would be
  // fewer of them than expected. The game would fail if a soldier was out of the board
  [
    {
      place: "surrounded by mountains",
      level: 3,
      mountains: 25,
      barbarians: [6, 9, 13],
    },
    {
      place: "next to the limits of the board",
      level: 22,
      mountains: 0,
      barbarians: [15, 16, 19],
    },
  ].forEach(({ place, level, mountains, barbarians }) => {
    it(`AI soldiers cannot move out-of-bounds when they are ${place}`, () => {
      const [initialBarbarians, ...barbariansByTurn] = barbarians;
      const checkBoard = (expectedBarbarians) => {
        cy.get('#board img[src*="/mob/barbarian/"]').should(
          "have.length",
          expectedBarbarians
        );
        cy.get('#board img[id^="obstacle"]').should("have.length", mountains);
      };

      // With other seeds, the AI may create a different number of barbarians
      start(level, 4);
      checkBoard(initialBarbarians);

      barbariansByTurn.forEach((expectedBarbarians) => {
        endTurn();
        checkBoard(expectedBarbarians);
      });
    });
  });
});
