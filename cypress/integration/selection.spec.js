/// <reference types="cypress" />

import { start, click, endTurn, moreStrength } from "../utils/ui.js";

context("Selection of units", () => {
  const isSelected = (icon) => {
    cy.get("#info").should("be.visible");
    cy.get("#board .selected-cell")
      .should("have.length", 1)
      .and("have.id", icon);
  };

  const isNothingSelected = () => {
    cy.get("#info").should("not.be.visible");
    cy.get("#board .selected-cell").should("not.exist");
  };

  it("A soldier cannot be moved after selecting another unit, until it's selected again", () => {
    start();

    click("#icon32a");
    click("#icon03n");
    cy.get("#type").should("have.value", "Wolves");
    click("#cell31");
    cy.get("#icon32a").should("exist");
    cy.get("#icon31a").should("not.exist");

    click("#icon32a");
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

  it("A soldier cannot be moved after opening the options", () => {
    start();

    click("#icon32a");
    click("#toggle-options");
    cy.get("#info").should("not.be.visible");
    click("#cell31");

    cy.get("#icon32a").should("exist");
    cy.get("#icon31a").should("not.exist");
  });

  it("Nothing happens when clicking outside of the range of the selected soldier", () => {
    const isStillSelected = (icon) => {
      cy.get("#modal").should("not.have.attr", "open");
      isSelected(icon);
    };

    start();

    click("#icon32a");
    // Too far, and an obstacle
    ["#cell62", "#cell33"].forEach((cell) => {
      click(cell);
      isStillSelected("icon32a");
      cy.get("#board .move-range").should("have.length", 10);
    });

    click("#cell30");
    cy.get("#icon30a").should("exist");

    // It has no movements left
    click("#icon30a");
    click("#cell31");
    isStillSelected("icon30a");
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

  it("The unit on the details panel is the highlighted one", () => {
    start();
    isNothingSelected();

    click("#icon32a");
    isSelected("icon32a");
    moreStrength();
    isSelected("icon32a");

    ["icon03n", "icon11A", "icon16N", "icon45e"].forEach((icon) => {
      click(`#${icon}`);
      isSelected(icon);
    });

    click("#close");
    isNothingSelected();
  });

  it("Clicking on the selected unit deselects it", () => {
    start();

    ["icon32a", "icon11A", "icon45e", "icon03n"].forEach((icon) => {
      click(`#${icon}`);
      isSelected(icon);
      click(`#${icon}`);
      isNothingSelected();
      cy.get("#board .move-range").should("not.exist");
    });

    // It can be selected again
    click("#icon32a");
    isSelected("icon32a");
  });

  it("Shows where the selected soldier can move and attack", () => {
    const isRange = (className, expected) =>
      cy.get("#board").should(($board) => {
        const ids = [...$board[0].querySelectorAll(`.${className}`)].map(
          ({ id }) => id.replace("cell", "")
        );
        expect(ids).to.deep.equal(expected);
      });
    const isNoRange = () => {
      isRange("move-range", []);
      isRange("attack-range", []);
    };

    start();
    isNoRange();

    click("#icon32a");
    isRange("move-range", [
      "12",
      "21",
      "22",
      "23",
      "30",
      "31",
      "41",
      "42",
      "43",
      "52",
    ]);
    isRange("attack-range", []);

    // Barbarians only have 1 movement
    click("#icon45e");
    isRange("move-range", ["35", "46", "55"]);
    isRange("attack-range", []);

    // Towns and wolves don't move
    ["#icon11A", "#icon03n"].forEach((icon) => {
      click(icon);
      isNoRange();
    });

    click("#icon32a");
    click("#close");
    isNoRange();

    click("#icon32a");
    click("#cell30");
    isNoRange();

    // It has no movements left
    click("#icon30a");
    isNoRange();

    // Two barbarians and a free town
    start(12);
    click("#icon54a");
    isRange("attack-range", ["33", "34", "65"]);

    // A free town and a roman
    click("#icon33e");
    isRange("move-range", ["23", "32", "43"]);
    isRange("attack-range", ["22", "53"]);

    // Surrounded by mountains
    start(16);
    click("#icon70a");
    isNoRange();
  });

  it("Nothing is selected after moving, opening the options, ending the turn or resetting the map", () => {
    start();

    click("#icon32a");
    click("#cell31");
    isNothingSelected();

    click("#icon31a");
    isSelected("icon31a");
    click("#toggle-options");
    isNothingSelected();
    click("#toggle-options");

    click("#icon45e");
    isSelected("icon45e");
    endTurn();
    isNothingSelected();

    click("#icon11A");
    isSelected("icon11A");
    cy.on("window:confirm", () => true);
    click("#reset_map");
    isNothingSelected();
  });
});
