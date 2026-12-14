const { defineConfig } = require("vitest/config");

module.exports = defineConfig({
  test: {
    include: [
      "src/scripts/map/tests/MapTest.js",
      "src/scripts/game/tests/EncounterTest.js",
      "src/scripts/game/tests/InfoLayerTest.js",
      "src/scripts/players/tests/PlayerTest.js",
    ],
  },
});
