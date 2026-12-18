// What the player can ask the game to do. The input code creates them, and Game.dispatch runs them

export const move = (unit, to) => ({ type: "MOVE", unit, to });

// The stat can be "quantity" or "quality" for a town, and "strength" for a soldier
export const upgrade = (unit, stat) => ({ type: "UPGRADE", unit, stat });

export const destroyUnit = (unit) => ({ type: "DESTROY_UNIT", unit });

export const endTurn = () => ({ type: "END_TURN" });

export const resetLevel = () => ({ type: "RESET_LEVEL" });
