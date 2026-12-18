// Translates between the positions of the game logic ({ row, column }) and the ids of the HTML elements.
// Only the code that deals with the browser should need this

const ANNOTATIONS = {
  human: { mob: "a", town: "A" },
  ai: { mob: "e", town: "E" },
  neutral: { mob: "n", town: "N" },
};

export const getCellId = ({ row, column }) => `cell${row}${column}`;

// "64a" for a human soldier in row 6, column 4. It's the common part of the ids of all the elements of a unit
export const getUnitDomId = ({ position, player, typeTag }) => {
  const type = typeTag === "Town" ? "town" : "mob";

  return `${position.row}${position.column}${ANNOTATIONS[player][type]}`;
};

export const getIconId = (unit) => `icon${getUnitDomId(unit)}`;

// Returns the position of a cell or unit id ("cell01", "icon01a"), or null if it's something else
export const getPosition = (id) => {
  const match = /^(?:cell|icon)(\d)(\d)/.exec(id);

  return match ? { row: Number(match[1]), column: Number(match[2]) } : null;
};
