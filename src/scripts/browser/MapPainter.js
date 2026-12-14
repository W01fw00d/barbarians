//TODO Name it BoardPainter
function MapPainter(iconTemplates) {
  this.iconTemplates = iconTemplates;

  this.paint = function (selector, content) {
    const element = document.querySelector(selector);
    if (element) {
      element.innerHTML = content;
    }
  };

  this.clearCell = function (y, x) {
    document.getElementById(`cell${y}${x}`).innerHTML = "";
  };

  this.eraseMap = function () {
    document.getElementById("map").innerHTML = "";
  };

  this.paintRow = function (rowIndex) {
    const row = document.createElement("tr");
    row.id = `row${rowIndex}`;

    const table = document.getElementById("map");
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
    cell.id = `cell${rowIndex}${columnIndex}`;
    cell.innerHTML = icon;
    cell.style.backgroundImage = `url(${imageRoute}${ground})`;
    document.getElementById(`row${rowIndex}`).appendChild(cell);

    const iconElement = document.getElementById(`icon${id}`);
    if (iconElement) {
      iconElement.style.display = display;
    }
  };

  this.repaintTown = function (cell, unit, extraTitle) {
    const { factionTag, stats, name } = unit;
    const faction = factionTag.toLowerCase();
    const { quantity, quality } = stats;

    const getAnnotation = () => {
      const roman = "roman";
      const factionsMap = {
        roman: "A",
        barbarian: "E",
        nature: "N", //not really used here
      };

      return factionsMap[faction || roman] || factionsMap[roman];
    };

    const getIconByStrength = function (strength) {
      const availableIcons = [2, 3, 4, 5, 6];

      return availableIcons.includes(strength)
        ? strength
        : availableIcons[availableIcons.length - 1];
    };

    const icon = document.querySelector(`${cell} a img`);
    const newId = icon.id.replaceAt(icon.id.length - 1, getAnnotation());

    icon.id = newId;
    icon.setAttribute(
      "src",
      `./src/images/board/town/${faction.toLowerCase()}/${getIconByStrength(
        quantity + quality
      )}.png`
    );
    document
      .querySelector(`${cell} a`)
      .setAttribute("title", `[${name}]${extraTitle}`);
  };

  this.repaintMob = function (cell, unit, extraTitle) {
    const { factionTag, strength, name, movements } = unit;
    const faction = factionTag.toLowerCase();

    const getAnnotation = () => {
      const roman = "roman";
      const factionsMap = {
        roman: "a",
        barbarian: "e",
        nature: "n", //not really used here
      };

      return factionsMap[faction || roman] || factionsMap[roman];
    };

    const icon = document.querySelector(`${cell} a img`);
    const newId = icon.id.replaceAt(icon.id.length - 1, getAnnotation());

    icon.id = newId;
    icon.setAttribute(
      "src",
      `./src/images/board/mob/${faction.toLowerCase()}/${
        faction === "roman" && movements === 0 ? "grey/" : ""
      }${this.iconTemplates.getSoldierIconByStrength(strength)}.png`
    );
    document
      .querySelector(`${cell} a`)
      .setAttribute("title", `[${name}]${extraTitle}`);
  };

  this.selectCell = (cell, faction) => {
    document.getElementById(cell).className = `cell selected-cell ${
      faction ? faction.toLowerCase() : factionsMap.nature
    }`;
  };

  this.unselectCell = (cell) => {
    document.getElementById(cell).className = "cell";
  };
}
