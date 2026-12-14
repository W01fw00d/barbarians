const { defineConfig } = require("vitest/config");

module.exports = defineConfig({
  test: {
    include: [
      // TODO: rename unit test files as *.test.js, include here dynamically all files that fit the convention
      "src/scripts/map/tests/MapTest.js",
      "src/scripts/game/tests/EncounterTest.js",
      "src/scripts/game/tests/InfoLayerTest.js",
      "src/scripts/players/tests/PlayerTest.js",
      "src/scripts/map/tests/LevelManagerTest.js",
      "src/scripts/game/tests/TurnManagerTest.js",
    ],
  },
});
