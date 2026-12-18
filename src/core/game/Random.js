const getRandomSeed = () => Math.floor(Math.random() * 2 ** 32);

// Source of luck for the game rules and the AI: the same seed always gives the same sequence of numbers (mulberry32).
// Things that don't affect the game, like the narration, shouldn't use it, as they would alter the sequence
export default function Random(seed = getRandomSeed()) {
  let state = seed >>> 0;

  // Like Math.random(): a number between 0 (included) and 1 (excluded)
  this.next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
