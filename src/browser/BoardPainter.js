import { getCellId, getIconId } from "./domIds.js";

const IMAGES_PATH = "./src/browser/images/board";

// By the character that they have on the level designs (see MapDesign)
const OBSTACLE_IMAGES = {
  x: "mountain/single",
  I: "mountain/range/left",
  X: "mountain/range/middle",
  D: "mountain/range/right",
  V: "tree",
};

export default function BoardPainter(iconTemplates) {
  this.iconTemplates = iconTemplates;

  this.paintUnit = function (unit) {
    document.getElementById(getCellId(unit.position)).innerHTML =
      iconTemplates.getIcon(unit);
  };

  this.clearCell = function (position) {
    document.getElementById(getCellId(position)).innerHTML = "";
  };

  const paintRow = function (cells, rowIndex) {
    const row = document.createElement("tr");
    row.id = `row${rowIndex}`;

    cells.split("").forEach((character, columnIndex) => {
      const cell = document.createElement("th");
      const obstacle = OBSTACLE_IMAGES[character];

      cell.className = "cell";
      cell.id = getCellId({ row: rowIndex, column: columnIndex });
      cell.style.backgroundImage = `url(${IMAGES_PATH}/land/grass.png)`;
      if (obstacle) {
        const id = `obstacle${rowIndex}${columnIndex}${character}`;
        cell.innerHTML = `<img id="${id}" src="${IMAGES_PATH}/land/${obstacle}.png">`;
      }
      row.appendChild(cell);
    });

    return row;
  };

  // Replaces everything on the board with the start of a level
  this.paintLevel = function (design, units) {
    const tableBody = document.createElement("tbody");
    tableBody.append(...design.map(paintRow));
    document.getElementById("board").replaceChildren(tableBody);

    units.forEach(this.paintUnit);
  };

  const repaintUnit = function (unit, image, extraTitle) {
    const cell = document.getElementById(getCellId(unit.position));
    const icon = cell.querySelector("a img");

    icon.id = getIconId(unit);
    icon.setAttribute("src", `./src/browser/images/board/${image}.png`);
    cell
      .querySelector("a")
      .setAttribute("title", `[${unit.name}]${extraTitle}`);
  };

  this.repaintTown = function (unit, extraTitle) {
    const { factionTag, stats } = unit;

    const getIconByStrength = function (strength) {
      const availableIcons = [2, 3, 4, 5, 6];

      return availableIcons.includes(strength)
        ? strength
        : availableIcons[availableIcons.length - 1];
    };

    const icon = getIconByStrength(stats.quantity + stats.quality);

    repaintUnit(unit, `town/${factionTag.toLowerCase()}/${icon}`, extraTitle);
  };

  this.repaintMob = function (unit, extraTitle) {
    const { factionTag, strength, movements } = unit;
    const faction = factionTag.toLowerCase();
    const used = faction === "roman" && movements === 0 ? "grey/" : "";
    const icon = this.iconTemplates.getSoldierIconByStrength(strength);

    repaintUnit(unit, `mob/${faction}/${used}${icon}`, extraTitle);
  };

  // Highlights a unit. Only one can be highlighted at a time
  this.highlightUnit = (unit) => {
    this.clearHighlight();
    document
      .getElementById(getIconId(unit))
      .classList.add("selected-cell", unit.factionTag.toLowerCase());
  };

  // Shows where the highlighted soldier can move to, and what it could attack from there
  this.highlightRange = ({ moves, attacks }) => {
    const addClass = (positions, className) =>
      positions.forEach((position) =>
        document.getElementById(getCellId(position)).classList.add(className)
      );

    addClass(moves, "move-range");
    addClass(attacks, "attack-range");
  };

  // It doesn't need the unit, as it could have moved, died or changed its faction after it was highlighted
  this.clearHighlight = () => {
    document
      .querySelectorAll("#board .selected-cell")
      .forEach(({ classList }) =>
        classList.remove("selected-cell", "roman", "barbarian", "nature")
      );
    document
      .querySelectorAll("#board .move-range, #board .attack-range")
      .forEach(({ classList }) =>
        classList.remove("move-range", "attack-range")
      );
  };
}
