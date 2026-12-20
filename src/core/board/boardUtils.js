// The board size is fixed: all the current maps in MapDesign are 8x8. A map with a different size would need a change here
const BOARD_SIZE = 8;

const isInsideBoard = ({ row, column }) =>
  row >= 0 && row < BOARD_SIZE && column >= 0 && column < BOARD_SIZE;

export const isSamePosition = (a, b) =>
  a.row === b.row && a.column === b.column;

export const getAllCells = () =>
  Array.from({ length: BOARD_SIZE ** 2 }, (_, index) => ({
    row: Math.floor(index / BOARD_SIZE),
    column: index % BOARD_SIZE,
  }));

// Returns the cells next to the given one (bottom, right, top, left), skipping those outside of the board
export function getNeighbours(row, column) {
  return [
    { row: row + 1, column },
    { row, column: column + 1 },
    { row: row - 1, column },
    { row, column: column - 1 },
  ].filter(isInsideBoard);
}
