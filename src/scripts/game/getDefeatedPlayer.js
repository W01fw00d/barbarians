// The human has to destroy all the barbarian soldiers. The AI wins by destroying all the roman soldiers, or by capturing all their towns.
// Returns "human", "ai", or null if the level has to continue
export default function getDefeatedPlayer({ human, ai }) {
  if (!human.units.mobs.length || !human.units.towns.length) {
    return "human";
  }

  return ai.units.mobs.length ? null : "ai";
}
