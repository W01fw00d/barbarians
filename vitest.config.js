const { defineConfig } = require("vitest/config");

module.exports = defineConfig({
  test: { include: ["src/scripts/map/tests/MapTest.js"] },
});