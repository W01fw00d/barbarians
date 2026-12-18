/// <reference types="cypress" />

import { start, click, endTurn } from "../utils/ui.js";
import { barbariansMapOneFirstTurn } from "../utils/barbarians.js";

context("Topbar actions", () => {
  it("When narration is enabled, speech plays and can then be muted again", () => {
    start(24);

    click("#toggle-options");
    cy.get("#enable_narration").should("not.be.checked");

    click("#enable_narration");
    cy.get("#enable_narration").should("be.checked");

    click("#toggle-options");
    cy.window().then(({ speechSynthesis }) => {
      expect(speechSynthesis.speaking).to.be.false;
    });

    endTurn().then(() => {
      cy.window().then(({ speechSynthesis }) => {
        expect(speechSynthesis.speaking).to.be.true;
      });
    });

    cy.get("#end_turn").should("be.enabled");
    click("#toggle-options");
    cy.get("#enable_narration").should("be.checked");

    click("#enable_narration");
    cy.get("#enable_narration").should("not.be.checked");
    cy.window().then(({ speechSynthesis }) => {
      expect(speechSynthesis.speaking).to.be.false;
    });
  });

  it("When user clicks next turn, a new player and AI unit should spawn and player gains 3 gold", () => {
    start();
    cy.get("#gold").should("have.value", 1);
    cy.get("#board")
      .find('img[src="./src/browser/images/board/mob/roman/1.png"]')
      .should("have.length", 1);
    cy.get("#board")
      .find('img[src="./src/browser/images/board/mob/barbarian/1.png"]')
      .should("have.length", 1);

    endTurn();

    cy.get("#gold").should("have.value", 4);
    cy.get("#board")
      .find('img[src="./src/browser/images/board/mob/roman/1.png"]')
      .should("have.length", 2);

    barbariansMapOneFirstTurn();
  });
});
