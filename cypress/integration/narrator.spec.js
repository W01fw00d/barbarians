/// <reference types="cypress" />

import {
  start,
  endTurn,
  click,
  canSeeSoldierInfo,
  moreStrength,
} from "../utils/ui.js";

const enableNarration = () => {
  click("#toggle-options");
  click("#enable_narration");
};

context("Narrator", () => {
  it("Roman soldier kills barbarian", () => {
    start(23);
    enableNarration();

    endTurn();

    click("#icon21a");
    canSeeSoldierInfo();
    moreStrength();
    moreStrength();

    cy.window().then(({ speechSynthesis }) => {
      expect(speechSynthesis.speaking).to.be.false;
    });
    click("#cell23").then(() => {
      cy.window().then(({ speechSynthesis }) => {
        expect(speechSynthesis.speaking).to.be.true;
      });
    });
  });

  it("Roman vs wolves", () => {
    start(23);
    enableNarration();

    endTurn();

    click("#icon21a");
    canSeeSoldierInfo();

    cy.window().then(({ speechSynthesis }) => {
      expect(speechSynthesis.speaking).to.be.false;
    });
    click("#cell11").then(() => {
      cy.window().then(({ speechSynthesis }) => {
        expect(speechSynthesis.speaking).to.be.true;
      });
    });
  });

  it("Roman captures barbarian town", () => {
    start(23);
    enableNarration();

    endTurn();

    click("#icon21a");
    canSeeSoldierInfo();

    cy.window().then(({ speechSynthesis }) => {
      expect(speechSynthesis.speaking).to.be.false;
    });
    click("#cell30").then(() => {
      cy.window().then(({ speechSynthesis }) => {
        expect(speechSynthesis.speaking).to.be.true;
      });
    });
  });

  it("Roman captures free town", () => {
    start(23);
    enableNarration();

    endTurn();

    click("#icon21a");
    canSeeSoldierInfo();

    cy.window().then(({ speechSynthesis }) => {
      expect(speechSynthesis.speaking).to.be.false;
    });
    click("#cell31").then(() => {
      cy.window().then(({ speechSynthesis }) => {
        expect(speechSynthesis.speaking).to.be.true;
      });
    });
  });

  it("Barbarian kills roman soldier", () => {
    start(23);
    enableNarration();

    endTurn();

    click("#icon21a");

    cy.window().then(({ speechSynthesis }) => {
      expect(speechSynthesis.speaking).to.be.false;
    });
    click("#cell23").then(() => {
      cy.window().then(({ speechSynthesis }) => {
        expect(speechSynthesis.speaking).to.be.true;
      });
    });
  });

  it("Barbarian vs wolves", () => {
    start(24);
    enableNarration();

    cy.window().then(({ speechSynthesis }) => {
      expect(speechSynthesis.speaking).to.be.false;
    });
    endTurn().then(() => {
      cy.window().then(({ speechSynthesis }) => {
        expect(speechSynthesis.speaking).to.be.true;
      });
    });
  });

  it("Barbarian captures roman town", () => {
    start(26);
    enableNarration();

    cy.window().then(({ speechSynthesis }) => {
      expect(speechSynthesis.speaking).to.be.false;
    });
    cy.get("#icon34A").should("exist");
    endTurn();

    // The new roman recruit recovers the town at the end of the same turn, so both captures are narrated
    cy.window().should(({ speechSynthesis }) => {
      expect(speechSynthesis.speaking).to.be.true;
      expect(speechSynthesis.spokenTexts).to.have.length(2);
      expect(speechSynthesis.spokenTexts[0]).to.contain(
        "our town, was captured by those damn barbarians."
      );
      expect(speechSynthesis.spokenTexts[1]).to.contain(
        "We captured a barbarian town"
      );
    });
    cy.get("#icon34A").should("exist");
  });

  it("Barbarian captures free town", () => {
    start(25);
    enableNarration();

    cy.window().then(({ speechSynthesis }) => {
      expect(speechSynthesis.speaking).to.be.false;
    });
    endTurn().then(() => {
      cy.wait(500);
      cy.window().then(({ speechSynthesis }) => {
        expect(speechSynthesis.speaking).to.be.true;
      });
    });
  });
});
