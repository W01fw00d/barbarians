import { getCellId, getIconId } from "./domIds.js";

export default function BoardPainter(iconTemplates) {
  this.iconTemplates = iconTemplates;

  this.paint = function (position, content) {
    const element = document.getElementById(getCellId(position));
    if (element) {
      element.innerHTML = content;
    }
  };

  this.clearCell = function (position) {
    document.getElementById(getCellId(position)).innerHTML = "";
  };

  this.eraseMap = function () {
    document.getElementById("board").innerHTML = "";
  };

  this.paintRow = function (rowIndex) {
    const row = document.createElement("tr");
    row.id = `row${rowIndex}`;

    const table = document.getElementById("board");
    let tableBody = table.tBodies[0];
    if (!tableBody) {
      tableBody = document.createElement("tbody");
      table.appendChild(tableBody);
    }
    tableBody.appendChild(row);
  };

  this.paintCell = function (
    id,
    rowIndex,
    columnIndex,
    icon,
    imageRoute,
    ground,
    display
  ) {
    const cell = document.createElement("th");
    cell.className = "cell";
    cell.id = getCellId({ row: rowIndex, column: columnIndex });
    cell.innerHTML = icon;
    cell.style.backgroundImage = `url(${imageRoute}${ground})`;
    document.getElementById(`row${rowIndex}`).appendChild(cell);

    const iconElement = document.getElementById(`icon${id}`);
    if (iconElement) {
      iconElement.style.display = display;
    }
  };

  const repaintUnit = function (unit, image, extraTitle) {
    const cell = document.getElementById(getCellId(unit.position));
    const icon = cell.querySelector("a img");

    icon.id = getIconId(unit);
    icon.setAttribute("src", `./src/images/board/${image}.png`);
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

  const getHighlightClasses = (unit) => [
    "selected-cell",
    unit.factionTag.toLowerCase(),
  ];

  // The rest of the classes have to be kept, as "icon" is needed to bind the clicks
  this.selectUnit = (unit) => {
    document
      .getElementById(getIconId(unit))
      .classList.add(...getHighlightClasses(unit));
  };

  // The unit could have died after it was selected
  this.unselectUnit = (unit) => {
    document
      .getElementById(getIconId(unit))
      ?.classList.remove(...getHighlightClasses(unit));
  };
}
