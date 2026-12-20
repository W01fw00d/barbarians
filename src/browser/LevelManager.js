import getDefeatedPlayer from "../core/game/getDefeatedPlayer.js";

// Tells the story of the campaign, and what happens at the end of each level
export default function LevelManager(
  browserUtils,
  mapDesign,
  soundManager,
  startingMapLevel
) {
  const maps_messages_eng = [
    "",
    "Welcome, Roman General! Some nasty Barbarians are assaulting the little towns outside Rome. Click on your soldiers to move them, defeat the enemy and recover those towns!",
    "Even little mountain towns have the right to be protected against the sadistic Barbarians!",
    "Those damn uncivilized folks! They aren't even able to organize for battle...",
    "Your explorer assures you that the road is safe... but something smells bad... it's like the smell of people that haven't washed for years!",
    "Damn it! Your explorer lured us to the enemy den. There're enemies everywhere!",
    "The traitor explorer is hiding somewhere in this barbarian valley... it's time for revenge!",
    "While our troops were in the valley, a giant wolf pack started causing chaos in nearby towns, lured by blood!",
    "Those Barbarians sure know how to ambush people in the mountains... but they'll never overcome the iron discipline of the Roman army!",
    "Finally... you arrive at the main Barbarian camp... but you are all alone. Regroup and finish the enemy!",
    "Rome's reinforcements are here! Time to finish off the last of the Barbarians... For Rome!",
    "test1",
    "test2",
  ];

  const maps_messages_spa = [
    "",
    "¡Bienvenido, general romano! Unos bárbaros están asaltando los pueblos de los alrededores de Roma. Haz clic en tus soldados para moverlos, ¡acaba con el enemigo y recupera esos pueblos!",
    "¡Incluso los pequeños pueblos de las montañas merecen ser protegidos de los sádicos bárbaros!",
    "Estos malditos incivilizados no son siquiera capaces de formar para la batalla...",
    "Tu explorador te ha asegurado que el paso es seguro... pero algo huele mal... como a gente que hace años que no se baña...",
    "¡Maldición! Tu explorador te ha llevado de lleno a la boca del lobo. ¡Hay enemigos por todas partes!",
    "Tu explorador traidor se oculta en algún lugar de este valle lleno de bárbaros... es hora de la venganza.",
    "¡Mientras nuestras tropas estaban destacadas en el valle, una manada gigantesca de lobos ha rodeado los poblados cercanos, atraída por la sangre!",
    "Estos bárbaros son buenos tendiendo emboscadas en las montañas... ¡Pero nunca vencerán a la férrea disciplina del ejército romano!",
    "Al fin... has llegado al campamento principal de los bárbaros... aunque solo quedas tú. ¡Reúne fuerzas y acaba con ellos!",
    "¡Han llegado los refuerzos que Roma prometió...! Es hora de terminar con los últimos supervivientes bárbaros... ¡Por Roma!",
  ];

  const getLevelMessage = (level) =>
    maps_messages_eng[level] || "A new map awaits you...";

  const announce = function (message) {
    soundManager.narrate().read(message);
    browserUtils.showMessage(message);
  };

  // Browsers don't allow speech until the player interacts with the page, so it's read when the message is closed
  const startMessage = getLevelMessage(startingMapLevel);
  browserUtils.showMessage(startMessage, () =>
    soundManager.narrate().read(startMessage)
  );

  // Check that there are still units in both sides; if not, victory one of the two factions wins
  this.checkEndOfLevelCondition = function (
    currentMapLevel,
    players,
    callback
  ) {
    /*TODO this is not the place for message strings.
    This function should call a Messager class with a messageType code
    */
    const victory_message_eng = "Victory! The area is safe again.",
      victory_message_spa = "¡Victoria! La zona vuelve a ser segura.",
      defeat_message_eng = "The Barbarians are everywhere! Rome will fall...",
      defeat_message_spa = "¡Los bárbaros están por todos lados! Roma caerá...",
      defeatedPlayer = getDefeatedPlayer(players);

    if (defeatedPlayer === "human") {
      browserUtils.showMessage(
        defeat_message_eng,
        () => callback && callback(currentMapLevel)
      );
    } else if (defeatedPlayer === "ai") {
      browserUtils.showMessage(victory_message_eng, () => {
        currentMapLevel++;
        showNextMapMsg(currentMapLevel);
        callback && callback(currentMapLevel);
      });
    } else {
      //TODO this is a code smell, this function is lying about currentMapLevel
      callback && callback(null);
    }
  };

  // Advance to the next level. If it's last level, show victory message and end game. Uses cookie for storing current level.
  var showNextMapMsg = function (currentMapLevel) {
    const win_message_eng =
      "Congratulations, you completed the game! Those Barbarians won't be a threat to our beloved Rome anymore... right?";
    const win_message_spa =
      "¡Felicidades, has completado el juego! Esos bárbaros no volverán a amenazar la bella Roma... ¿O tal vez esto solo sea el principio?";

    const lastCampaignMap = 10;
    const endGameTestMap = 21;
    if (
      currentMapLevel == lastCampaignMap + 1 ||
      currentMapLevel == endGameTestMap + 1 ||
      currentMapLevel >= mapDesign.blueprints.length
    ) {
      browserUtils.showMessage(win_message_eng, resetGame);
    } else {
      announce(getLevelMessage(currentMapLevel));
    }
  };

  var resetGame = function () {
    browserUtils.navigateToDefaultMap();
  };
}
