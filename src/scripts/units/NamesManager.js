import UnitNames from "./UnitNames.js";

//TODO move this into literals/
export default function NamesManager(random) {
  this.random = random;
  this.unitNames = new UnitNames();
  // Names not used yet, by list
  this.availableNames = {};
}

NamesManager.prototype.unitNames;
NamesManager.prototype.availableNames;

// Returns a name string, chosen randomly. Names aren't repeated until all the names of their list have been used
NamesManager.prototype.getRandomName = function (type, faction) {
  let listName;

  switch (type) {
    case "mob":
      listName =
        faction === "human" ? "romanSoldierNames" : "barbarianSoldierNames";

      break;

    case "town":
      listName = faction === "human" ? "romanTownNames" : "barbarianTownNames";

      break;
  }

  if (!this.availableNames[listName]?.length) {
    this.availableNames[listName] = [...this.unitNames[listName]];
  }

  const names = this.availableNames[listName];
  const randomNumber = Math.floor(this.random.next() * names.length);

  return names.splice(randomNumber, 1)[0];
};
