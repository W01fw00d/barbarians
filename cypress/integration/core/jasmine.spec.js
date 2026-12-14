/// <reference types="cypress" />

context("Jasmine Unit Tests", () => {
  it("Check if tests are green", () => {
    // This is a hack to allow executing all utests and ftests faster
    cy.visit("SpecRunner.html");

    cy.get("body").should(($body) => {
      const hasPassingSpecs =
        $body.find(".jasmine-overall-result.jasmine-passed").length > 0;
      const hasNoSpecs = $body.text().includes("No specs found");

      expect(hasPassingSpecs || hasNoSpecs).to.be.true;
    });
  });

  afterEach(function () {
    if (this.currentTest.state === "failed") {
      Cypress.runner.stop();
    }
  });
});
