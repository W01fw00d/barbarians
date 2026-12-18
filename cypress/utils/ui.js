export const click = (selector) => cy.get(selector).click();

export const start = (level, seed) => {
  cy.visit(
    `index.html${
      level ? `?level=${level}&` : `?`
    }muteNarration&disableAnimations${seed === undefined ? `` : `&seed=${seed}`}`
  );
  click("#modal-ok");
  cy.get("#modal").should("not.have.attr", "open");
};

export const endTurn = () => cy.get("#end_turn").click();
export const moreStrength = () => cy.get("#improve_strength").click();

export const canSeeSoldierInfo = () =>
  cy.get("#soldier_info").should("be.visible");

export const isMobsCount = (faction, expected) =>
  cy
    .get("#board")
    .find(`img[src="./src/browser/images/board/mob/${faction}/1.png"]`)
    .should("have.length", expected);

export const isBarbarianMobsCount = (expected) =>
  cy
    .get("#board")
    .find(`img[src="./src/browser/images/board/mob/barbarian/1.png"]`)
    .should("have.length", expected);
