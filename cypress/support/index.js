// ***********************************************************
// This example support/index.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import "./commands";

// Replace browser speech synthesis with a silent mock in E2E tests.
Cypress.on("window:before:load", (win) => {
  let speaking = false;

  Object.defineProperty(win, "speechSynthesis", {
    configurable: true,
    value: {
      get speaking() {
        return speaking;
      },
      speak() {
        speaking = true;
      },
      cancel() {
        speaking = false;
      },
    },
  });
});

// Alternatively you can use CommonJS syntax:
// require('./commands')
