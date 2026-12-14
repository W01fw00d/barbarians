describe("LevelManager", () => {
  let currentMapLevel, browserUtils, levelManager, soundManager, players;

  beforeEach(() => {
    currentMapLevel = 1;

    browserUtils = new BrowserUtils();
    mapDesign = new MapDesign();
    soundManager = new SoundManager();
    levelManager = new LevelManager(browserUtils, mapDesign, soundManager);

    //TODO: use createPlayersFixture(); instead
    players = {
      human: {
        units: {
          mobs: [],
          towns: [],
        },
      },
      ai: {
        units: {
          mobs: [],
          towns: [],
        },
      },
    };

    spyOn(browserUtils, "navigateToDefaultMap");
    spyOn(browserUtils, "showMessage");
    //spyOn(soundManager, 'narrate');
  });

  describe("when there are roman units and barbarian soldiers", () => {
    beforeEach(() => {
      players.human.units.mobs.push({
        player: "human",
        type: "Soldier",
        name: "Mock Name",
      });

      players.human.units.towns.push({
        player: "human",
        type: "Town",
        name: "Mock Name",
      });

      players.ai.units.mobs.push({
        player: "ai",
        type: "Soldier",
        name: "Mock Name",
      });
    });

    it("end of game shall not happen, no message shall be shown", () => {
      const callback = jasmine.createSpy("callback");

      levelManager.checkEndOfLevelCondition(currentMapLevel, players, callback);

      expect(browserUtils.showMessage).not.toHaveBeenCalled();
      expect(callback).toHaveBeenCalledWith(null);
    });
  });

  describe("when there aren't any roman soldiers", () => {
    beforeEach(() => {
      players.human.units.towns.push({
        player: "human",
        type: "Town",
        name: "Mock Name",
      });

      players.ai.units.mobs.push({
        player: "ai",
        type: "Soldier",
        name: "Mock Name",
      });
    });

    it("shows the defeat message and reports the current level", () => {
      const defeatMessage =
        "The Barbarians are everywhere! Rome will fall...";
      const callback = jasmine.createSpy("callback");

      levelManager.checkEndOfLevelCondition(currentMapLevel, players, callback);

      expect(browserUtils.showMessage).toHaveBeenCalledWith(
        defeatMessage,
        jasmine.any(Function)
      );
      expect(callback).not.toHaveBeenCalled();

      browserUtils.showMessage.calls.mostRecent().args[1]();

      expect(callback).toHaveBeenCalledWith(currentMapLevel);
    });
  });

  describe("when there aren't any barbarian units", () => {
    beforeEach(() => {
      players.human.units.mobs.push({
        player: "human",
        type: "Soldier",
        name: "Mock Name",
      });

      players.human.units.towns.push({
        player: "human",
        type: "Town",
        name: "Mock Name",
      });
    });

    it("advances to the next map and shows the victory and level messages", () => {
      const victoryMessage = "Victory! The area is safe again.";
      const nextLevelMessage =
        "Even little mountain towns have the right to be protected against the sadistic Barbarians!";
      const callback = jasmine.createSpy("callback");

      levelManager.checkEndOfLevelCondition(currentMapLevel, players, callback);

      expect(browserUtils.showMessage).toHaveBeenCalledWith(
        victoryMessage,
        jasmine.any(Function)
      );

      browserUtils.showMessage.calls.mostRecent().args[1]();

      expect(browserUtils.showMessage).toHaveBeenCalledWith(nextLevelMessage);
      expect(callback).toHaveBeenCalledWith(currentMapLevel + 1);
    });
  });

  describe("when there aren't any barbarian units and there are no more levels left", () => {
    beforeEach(() => {
      players.human.units.mobs.push({
        player: "human",
        type: "Soldier",
        name: "Mock Name",
      });

      players.human.units.towns.push({
        player: "human",
        type: "Town",
        name: "Mock Name",
      });
    });

    it("shows the completion message and resets the game", () => {
      const completionMessage =
        "Congratulations, you completed the game! Those Barbarians won't be a threat for our beloved Rome anymore... right?";
      const currentMapLevel = mapDesign.blueprints.length - 1;
      const callback = jasmine.createSpy("callback");

      levelManager.checkEndOfLevelCondition(currentMapLevel, players, callback);

      browserUtils.showMessage.calls.mostRecent().args[1]();

      expect(browserUtils.showMessage).toHaveBeenCalledWith(
        completionMessage,
        jasmine.any(Function)
      );
      expect(callback).toHaveBeenCalledWith(mapDesign.blueprints.length);

      browserUtils.showMessage.calls.mostRecent().args[1]();

      expect(browserUtils.navigateToDefaultMap).toHaveBeenCalled();
    });
  });
});
