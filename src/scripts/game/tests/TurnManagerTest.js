const flushAsyncCallbacks = () =>
  new Promise((resolve) => setTimeout(resolve, 0));

describe("TurnManager", () => {
  beforeEach(() => {
    currentMapLevel = 1;
    browserUtils = {
      navigateToDefaultMap: jasmine.createSpy("navigateToDefaultMap"),
      showMessage: jasmine.createSpy("showMessage"),
    };
    mapDesign = new MapDesign();
    soundManager = {
      narrate: () => ({ read: jasmine.createSpy("read") }),
    };
    encounter = new Encounter();
    levelManager = new LevelManager(
      browserUtils,
      mapDesign,
      soundManager,
      currentMapLevel
    );
    namesManager = new NamesManager();
    iconTemplates = new IconTemplates();
    map = new Map();
    mapPainter = new MapPainter();
    spyOn(mapPainter, "paint");
    animationManager = {
      enableAnimations: false,
      sleepHalfStep: () => Promise.resolve(),
    };

    turnManager = new TurnManager(
      encounter,
      levelManager,
      namesManager,
      iconTemplates,
      map,
      mapPainter,
      animationManager
    );

    const human = new Human();
    human.name = "human";
    human.setGold(1);
    human.units = {
      mobs: [],
      towns: [],
    };

    const ai = new AI();
    ai.name = "ai";
    ai.setGold(1);
    ai.units = {
      mobs: [],
      towns: [],
    };

    players = {
      human: human,
      ai: ai,
    };

    spyOn(namesManager, "getRandomName");
    spyOn(players.ai, "performTurn").and.callFake(
      (endAITurn, checkEncounter) => {
        players.ai.units.mobs.forEach(checkEncounter);
        endAITurn();
      }
    );
    spyOn(players.human, "setGold");
    spyOn(levelManager, "checkEndOfLevelCondition");
  });

  //endTurn
  describe("When turn is finished and a Human Town has empty space", () => {
    it("A new Human Soldier will be created", async () => {
      spyOn(iconTemplates, "getHumanMob");
      spyOn(encounter, "check");

      const unitCell = "icon10A";

      players.human.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getHumanMob).toHaveBeenCalled();
      expect(encounter.check).toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(1);
    });
  });

  describe("When turn is finished and a Town has no empty spaces", () => {
    it("A new Soldier will NOT be created on out-of-bottom-bounds", async () => {
      spyOn(iconTemplates, "getHumanMob");
      spyOn(encounter, "check");

      const unitCell = "icon73A";
      const occupied = "icon00N";

      spyOn(map, "getCellId")
        .withArgs("#cell83")
        .and.returnValue(undefined)
        .withArgs("#cell63")
        .and.returnValue(occupied)
        .withArgs("#cell72")
        .and.returnValue(occupied)
        .withArgs("#cell74")
        .and.returnValue(occupied);

      players.human.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getHumanMob).not.toHaveBeenCalled();
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });

    it("A new Soldier will NOT be created on out-of-top-bounds", async () => {
      spyOn(iconTemplates, "getHumanMob");
      spyOn(encounter, "check");

      const unitCell = "icon03A";
      const occupied = "icon00N";

      spyOn(map, "getCellId")
        .withArgs("#cell-13")
        .and.returnValue(undefined)
        .withArgs("#cell13")
        .and.returnValue(occupied)
        .withArgs("#cell02")
        .and.returnValue(occupied)
        .withArgs("#cell04")
        .and.returnValue(occupied);

      players.human.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getHumanMob).not.toHaveBeenCalled();
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });

    it("A new Soldier will NOT be created on out-of-right-bounds", async () => {
      spyOn(iconTemplates, "getHumanMob");
      spyOn(encounter, "check");

      const unitCell = "icon37A";
      const occupied = "icon00N";

      spyOn(map, "getCellId")
        .withArgs("#cell38")
        .and.returnValue(undefined)
        .withArgs("#cell36")
        .and.returnValue(occupied)
        .withArgs("#cell27")
        .and.returnValue(occupied)
        .withArgs("#cell47")
        .and.returnValue(occupied);

      players.human.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getHumanMob).not.toHaveBeenCalled();
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });

    it("A new Soldier will NOT be created on out-of-left-bounds", async () => {
      spyOn(iconTemplates, "getHumanMob");
      spyOn(encounter, "check");

      const unitCell = "icon30A";
      const occupied = "icon00N";

      spyOn(map, "getCellId")
        .withArgs("#cell3-1")
        .and.returnValue(undefined)
        .withArgs("#cell31")
        .and.returnValue(occupied)
        .withArgs("#cell20")
        .and.returnValue(occupied)
        .withArgs("#cell40")
        .and.returnValue(occupied);

      players.human.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getHumanMob).not.toHaveBeenCalled();
      expect(encounter.check).not.toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(0);
    });
  });

  describe("When turn is finished and Town has empty spaces but only 1 quantity", () => {
    it("Only 1 new Soldier will be created", async () => {
      spyOn(iconTemplates, "getHumanMob");
      spyOn(encounter, "check");

      const unitCell = "icon10A";

      players.human.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getHumanMob).toHaveBeenCalled();
      expect(encounter.check).toHaveBeenCalled();
      expect(players.human.units.mobs.length).toBe(1);
    });
  });

  describe("When turn is finished and an AI Town has empty space", () => {
    it("A new AI Soldier will be created", async () => {
      spyOn(iconTemplates, "getAIMob");
      spyOn(encounter, "check");

      const unitCell = "icon10E";

      players.ai.units.towns.push({
        cell: unitCell,
        stats: {
          quantity: 1,
          quality: 1,
        },
      });

      turnManager.endTurn(currentMapLevel, players);
      await flushAsyncCallbacks();

      expect(iconTemplates.getAIMob).toHaveBeenCalled();
      expect(encounter.check).toHaveBeenCalled();
      expect(players.ai.units.mobs.length).toBe(1);
    });
  });
  describe("When turn is finished and the level has not ended", () => {
    it("Human and AI will gain 3 gold", () => {
      spyOn(encounter, "check");

      turnManager.endTurn(currentMapLevel, players);

      expect(players.ai.gold).toBe(4);
      expect(players.human.setGold).toHaveBeenCalledWith(4);
    });

    it("The End of Level Condition is checked", () => {
      spyOn(encounter, "check");

      turnManager.endTurn(currentMapLevel, players);

      expect(levelManager.checkEndOfLevelCondition).toHaveBeenCalled();
    });
  });
  describe("When turn is finished and a Human Soldier exists", () => {
    it("They recover all their movements and are painted as active", () => {
      spyOn(iconTemplates, "getHumanMob");
      spyOn(encounter, "check");

      const totalMovements = 3;
      const id = "00a";
      const name = "name";
      const strength = 1;
      const movements = 1;

      players.human.units.mobs.push({
        cell: "icon" + id,
        name: name,
        strength: strength,
        movements: movements,
        totalMovements: totalMovements,
      });

      turnManager.endTurn(currentMapLevel, players);

      expect(players.human.units.mobs[0].movements).toBe(totalMovements);
      expect(iconTemplates.getHumanMob).toHaveBeenCalledWith(
        id,
        name,
        totalMovements,
        strength
      );
    });
  });

  describe("When turn is finished and an AI Soldier exists", () => {
    it("They recover all their movements", () => {
      spyOn(iconTemplates, "getHumanMob");
      spyOn(encounter, "check");

      const totalMovements = 3;

      players.ai.units.mobs.push({
        cell: "icon00e",
        movements: 1,
        totalMovements: totalMovements,
      });

      turnManager.endTurn(currentMapLevel, players);

      expect(players.ai.units.mobs[0].movements).toBe(totalMovements);
    });
  });
});
