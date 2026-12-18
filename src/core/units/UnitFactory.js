const FACTION_TAGS = { human: "Roman", ai: "Barbarian", neutral: "Nature" };

// Creates units as plain data. Each one has an id that never changes, even if it moves or is conquered
export default function UnitFactory() {
  let lastId = 0;

  const createUnit = (player, name, position, typeTag) => ({
    id: ++lastId,
    player,
    name,
    position: { row: position.row, column: position.column },
    typeTag,
    factionTag: FACTION_TAGS[player],
  });

  this.createTown = (player, name, position) => ({
    ...createUnit(player, name, position, "Town"),
    stats: {
      quantity: 1,
      quality: 1,
      quantityUpgradePrice: 1,
      qualityUpgradePrice: 1,
    },
  });

  this.createMob = (player, name, position, { movements, strength }) => ({
    ...createUnit(
      player,
      name,
      position,
      player === "neutral" ? "Beast" : "Soldier"
    ),
    totalMovements: movements,
    movements,
    strength,
  });
}
