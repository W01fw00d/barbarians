const scripts = [
  "src/scripts/browser/BrowserUtils.js",
  "src/scripts/browser/BoardPainter.js",
  "src/scripts/browser/DetailsPanelPainter.js",
  "src/scripts/board/MapDesign.js",
  "src/scripts/board/LevelManager.js",
  "src/scripts/board/randomMapGenerator.js",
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
];

document.write(
  scripts.map((src) => `<script src="${src}"><\/script>`).join("\n")
);
