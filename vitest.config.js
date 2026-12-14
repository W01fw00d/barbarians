const { defineConfig } = require("vitest/config");

module.exports = defineConfig({
  test: {
    include: [
      // TODO: include all that are not spec.js, rename unit test files as *.test.js
      "src/scripts/map/tests/MapTest.js",
      "src/scripts/game/tests/EncounterTest.js",
      "src/scripts/game/tests/InfoLayerTest.js",
      "src/scripts/players/tests/PlayerTest.js",
      "src/scripts/map/tests/LevelManagerTest.js",
    ],
  },
});
