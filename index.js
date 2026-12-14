const scripts = [
  "lib/jquery-2.1.4.js",
  "lib/bootstrap.min.js",
  "src/scripts/browser/BrowserUtils.js",
  "src/scripts/browser/MapPainter.js",
  "src/scripts/browser/DetailsPanelPainter.js",
  "src/scripts/map/MapDesign.js",
  "src/scripts/map/Map.js",
  "src/scripts/map/LevelManager.js",
  "src/scripts/map/randomMapGenerator.js",
  "src/scripts/game/Game.js",
  "src/scripts/game/InfoLayer.js",
  "src/scripts/game/Encounter.js",
  "src/scripts/game/TurnManager.js",
  "src/scripts/game/DiaryGenerator.js",
  "src/scripts/game/SoundManager.js",
  "src/scripts/game/AnimationManager.js",
  "src/scripts/players/Faction.js",
  "src/scripts/players/Player.js",
  "src/scripts/players/AI.js",
  "src/scripts/players/Human.js",
  "src/scripts/players/Neutral.js",
  "src/scripts/units/UnitNames.js",
  "src/scripts/units/NamesManager.js",
  "src/scripts/units/IconTemplates.js",
  "src/scripts/main.js",
];

document.write(
  scripts.map((src) => `<script src="${src}"><\/script>`).join("\n")
);
