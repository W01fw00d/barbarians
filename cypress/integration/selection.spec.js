/// <reference types="cypress" />

import { start, click, endTurn, moreStrength } from "../utils/ui.js";

context("Selection of units", () => {
  it("Player can look at other units before moving the selected soldier", () => {
    start();

    click("#icon32a");
    click("#icon03n");
    cy.get("#type").should("have.value", "Wolves");
    click("#cell31");

    cy.get("#icon31a").should("exist");
  });

  it("A soldier cannot be moved after closing its details", () => {
    start();

    click("#icon32a");
    click("#close");
    click("#cell31");

    cy.get("#icon32a").should("exist");
    cy.get("#icon31a").should("not.exist");
  });

  it("Player can try an invalid movement twice, and then a valid one", () => {
    start();

    click("#icon32a");
    click("#cell62");
    click("#modal-ok");
    click("#cell62");
    click("#modal-ok");
    click("#cell31");

    cy.get("#icon31a").should("exist");
  });

  it("The actions affect the soldier on the details panel, even if it has no movements left", () => {
    start(16);
    endTurn();

    click("#icon21a");
    click("#cell23");
    click("#icon70a");
    click("#icon23a");
    cy.get("#movement").should("contain", "Movements left: [0]");
    moreStrength();
    cy.get("#strength").should("contain", "Combat strength: [2].");
    cy.get("#icon23a").should("have.attr", "src").and("include", "/2.png");
    cy.get("#icon70a").should("have.attr", "src").and("include", "/1.png");

    cy.on("window:confirm", () => true);
    click("#destroy");
    cy.get("#icon23a").should("not.exist");
    cy.get("#icon70a").should("exist");
  });
});
