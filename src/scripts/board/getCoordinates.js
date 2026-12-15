// Returns the { row, column } of a cell or unit id ("cell01", "#cell01", "icon01a"), or null if it's something else
export default function getCoordinates(id) {
  const match = /^(?:#?cell|icon)(\d)(\d)/.exec(id);

  return match ? { row: Number(match[1]), column: Number(match[2]) } : null;
}
