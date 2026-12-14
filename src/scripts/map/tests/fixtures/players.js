const createPlayerFixture = () => ({
  units: {
    mobs: [],
    towns: [],
  },
});

export function createPlayersFixture() {
  return {
    human: createPlayerFixture(),
    ai: createPlayerFixture(),
    neutral: createPlayerFixture(),
  };
}
