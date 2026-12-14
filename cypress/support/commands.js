// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add("login", (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add("drag", { prevSubject: 'element'}, (subject, target, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add("dismiss", { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite("visit", (originalFn, url, options) => { ... })

Cypress.Commands.add(
  "drag",
  { prevSubject: "element" },
  (subject, target, options = {}) => {
    const dataTransfer = new DataTransfer();

    return cy
      .wrap(subject)
      .trigger("dragstart", {
        dataTransfer,
        eventConstructor: "DragEvent",
        ...options,
      })
      .then(() =>
        cy
          .get(target)
          .trigger("dragover", {
            dataTransfer,
            eventConstructor: "DragEvent",
            ...options,
          })
          .trigger("drop", {
            dataTransfer,
            eventConstructor: "DragEvent",
            ...options,
          })
      );
  }
);
