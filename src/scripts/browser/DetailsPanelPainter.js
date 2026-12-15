//TODO the functions inside this class need some refactoring work
export default function DetailsPanelPainter() {
  const getElement = (id) => document.getElementById(id);
  const showElement = (id) => getElement(id).classList.remove("hidden-div");
  const hideElement = (id) => getElement(id).classList.add("hidden-div");

  this.hide = function () {
    hideElement("info");
  };

  this.showHumanTownPanel = function (
    players,
    unit,
    name,
    strength,
    quantity,
    quality,
    quantityUpgradePrice,
    qualityUpgradePrice
  ) {
    updateDataLabels("Roman", "Town", name);
    updateHumanTownStats(
      players,
      unit,
      quantity,
      quality,
      quantityUpgradePrice,
      qualityUpgradePrice
    );

    paintBackground("roman town");
    showTownDetails();
    showPanel();
  };

  this.showAITownPanel = function (name) {
    showAdversaryTownPanel("Barbarian", "Town", name);

    paintBackground("barbarian town");
    showTownDetails();
    showPanel();
  };

  this.showNeutralTownPanel = function (name) {
    showAdversaryTownPanel("Nature", "Free Town");

    paintBackground("nature town");
    showTownDetails();
    showPanel();
  };

  this.showHumanSoldierPanel = function (name, strength, movements) {
    updateDataLabels("Roman", "Soldier", name);
    showImproveStrengthButton(strength);
    updateHumanSoldierStats(movements, strength);

    showSoldierDetails();
    showDestroyButton();

    paintBackground("roman soldier");
    showPanel();
  };

  this.showAISoldierPanel = function (name, strength) {
    updateDataLabels("Barbarian", "Soldier");
    updateAISoldierStats(strength);

    hideImproveStrengthButton();
    hideDestroyButton();
    showSoldierDetails();

    paintBackground("barbarian soldier");
    showPanel();
  };

  this.showNeutralSoldierPanel = function (name) {
    updateDataLabels("Nature", "Wolves");
    updateNeutralSoldierStats();

    hideImproveStrengthButton();
    hideDestroyButton();
    showSoldierDetails();

    paintBackground("nature soldier");
    showPanel();
  };

  var showPanel = () => {
    showElement("info");
  };

  var showAdversaryTownPanel = function (faction, type, name) {
    updateDataLabels(faction, type, name);
    getElement("improve_quantity").innerHTML = "";
    getElement("improve_quality").innerHTML = "";
    getElement("prod").innerHTML = "";
    hideElement("improve_quantity");
    hideElement("improve_quality");
    hideElement("prod");
  };

  var showSoldierDetails = function () {
    hideElement("town_info");
    showElement("soldier_info");
  };

  var showTownDetails = function () {
    showElement("town_info");
    hideElement("soldier_info");
  };

  var showDestroyButton = function () {
    showElement("destroy");
  };

  var hideDestroyButton = function () {
    hideElement("destroy");
  };

  var hideImproveStrengthButton = function () {
    hideElement("improve_strength");
  };

  var updateDataLabels = function (faction, type, name) {
    getElement("player").value = faction;
    getElement("type").value = type;

    if (name) {
      getElement("name").value = name;
      showElement("name_descriptor");
      showElement("name");
    } else {
      hideElement("name_descriptor");
      hideElement("name");
    }
  };

  var showImproveStrengthButton = function (strength) {
    getElement("improve_strength").value = strength;
    showElement("improve_strength");
  };

  var updateHumanTownStats = function (
    players,
    unit,
    quantity,
    quality,
    quantityUpgradePrice,
    qualityUpgradePrice
  ) {
    getElement("improve_quantity").innerHTML = quantityUpgradePrice;
    getElement("improve_quality").innerHTML = qualityUpgradePrice;
    showElement("improve_quantity");
    showElement("improve_quality");

    //TODO pass to this function only the callback function "upgradeMode", not all players
    //TODO Clicking on improve quantity shouldn close the details panel when success
    getElement("improve_quantity").onclick = function () {
      players.human.upgradeMode(unit, "improve_quantity");
    };

    getElement("improve_quality").onclick = function () {
      players.human.upgradeMode(unit, "improve_quality");
    };

    getElement("improve_quantity").innerHTML =
      `👥 Improve Quantity (-${quantityUpgradePrice} 💰)`;
    getElement("improve_quality").innerHTML =
      `💪 Improve Quality (-${qualityUpgradePrice} 💰)`;
    getElement("prod").innerHTML =
      `Producing [${quantity}] soldiers with [${quality}] strength each turn.`;
    showElement("prod");
  };

  var updateHumanSoldierStats = function (movements, strength) {
    getElement("movement").innerHTML = `Movements left: [${movements}]`;
    getElement("strength").innerHTML = `Combat strength: [${strength}].`;
    getElement("improve_strength").innerHTML =
      `💪 Improve Strength (-${strength} 💰)`;
  };

  var updateAISoldierStats = function (strength) {
    getElement("movement").innerHTML = "";
    getElement("strength").innerHTML = `Combat strength: [${strength}].`;
  };

  var updateNeutralSoldierStats = function () {
    //TODO move to LiteralsManager when its created
    const move_message_eng = "They protect their territory",
      move_message_spa = "Prefiere defender su territorio",
      strength_message_eng = "Can devour an undertrained human",
      strength_message_spa = "Puede devorar a alguien con poco entrenamiento";

    getElement("movement").innerHTML = move_message_eng;
    getElement("strength").innerHTML = strength_message_eng;
  };

  var paintBackground = (classes) => {
    document.getElementById("info").className = `info ${classes}`;
  };
}
