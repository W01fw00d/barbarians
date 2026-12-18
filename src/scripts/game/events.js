// What the game rules tell to the outside. They change the state and return a list of these events,
// and the Presenter shows them on the browser.
// Units are copied, so an event always describes the moment when it happened, even if it's shown later

export const unitSpawned = (unit) => ({
  type: "UNIT_SPAWNED",
  unit: structuredClone(unit),
});

export const unitMoved = (unit, from) => ({
  type: "UNIT_MOVED",
  unit: structuredClone(unit),
  from: structuredClone(from),
});

export const moveRejected = (player) => ({ type: "MOVE_REJECTED", player });

// The movements of a unit have changed, because it fought or a new turn started
export const unitUpdated = (unit) => ({
  type: "UNIT_UPDATED",
  unit: structuredClone(unit),
});

// There's no killer when the player destroys their own soldier
export const unitDied = (unit, killer = null) => ({
  type: "UNIT_DIED",
  unit: structuredClone(unit),
  killer: structuredClone(killer),
});

// previousTown is the town as it was before being captured
export const townCaptured = (previousTown, town, conqueror) => ({
  type: "TOWN_CAPTURED",
  previousTown: structuredClone(previousTown),
  town: structuredClone(town),
  conqueror: structuredClone(conqueror),
});

export const townUpgraded = (town) => ({
  type: "TOWN_UPGRADED",
  town: structuredClone(town),
});

export const soldierUpgraded = (unit) => ({
  type: "SOLDIER_UPGRADED",
  unit: structuredClone(unit),
});

export const upgradeRejected = (player) => ({
  type: "UPGRADE_REJECTED",
  player,
});

export const goldChanged = ({ name, gold }) => ({
  type: "GOLD_CHANGED",
  player: name,
  gold,
});

// A unit starts and finishes doing something during the turn: a town produces soldiers, or an AI soldier moves.
// What happens in the middle is told by other events
export const unitActionStarted = (unit) => ({
  type: "UNIT_ACTION_STARTED",
  unit: structuredClone(unit),
});

export const unitActionEnded = (unit) => ({
  type: "UNIT_ACTION_ENDED",
  unit: structuredClone(unit),
});

// The design has the obstacles, and the units are the ones at the start of the level
export const levelStarted = (design, units, gold) => ({
  type: "LEVEL_STARTED",
  design,
  units: structuredClone(units),
  gold,
});

export const aiTurnStarted = () => ({ type: "AI_TURN_STARTED" });
