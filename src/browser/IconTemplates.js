import { getUnitDomId } from "./domIds.js";

export default function IconTemplates() {}

IconTemplates.prototype.getBase = (unit, title, img, draggable = false) => {
  const id = getUnitDomId(unit);

  return (
    `<a id="tooltip${id}" ` +
    `class="icon-wrapper" ` +
    `href="#" ` +
    `title="${title}"${draggable ? ' draggable="true"' : ""}>` +
    `<img class="icon" id="icon${id}" src="./src/browser/images/board/${img}.png"/>` +
    `</a>`
  );
};

IconTemplates.prototype.getSoldierIconByStrength = function (strength) {
  const availableIcons = [1, 2, 4, 8];

  return availableIcons.includes(strength)
    ? strength
    : availableIcons[availableIcons.length - 1];
};

IconTemplates.prototype.getAIMob = function (unit) {
  const icon = this.getSoldierIconByStrength(unit.strength);

  return this.getBase(unit, "[Barbarian]", `mob/barbarian/${icon}`);
};

const getHumanMobTitle = ({ name, movements, strength }) =>
  `[${name}] | 🦶 Moves: [${movements}] | 💪 Strength: [${strength}]`;

IconTemplates.prototype.getHumanMob = function (unit) {
  const draggable = true;
  const icon = this.getSoldierIconByStrength(unit.strength);

  return this.getBase(
    unit,
    getHumanMobTitle(unit),
    `mob/roman/${icon}`,
    draggable
  );
};

IconTemplates.prototype.getUsedHumanMob = function (unit) {
  const icon = this.getSoldierIconByStrength(unit.strength);

  return this.getBase(unit, getHumanMobTitle(unit), `mob/roman/grey/${icon}`);
};

IconTemplates.prototype.getNeutralMob = function (unit) {
  return this.getBase(unit, "Hungry wolves", "mob/nature/wolves");
};

IconTemplates.prototype.getNeutralTown = function (unit) {
  return this.getBase(unit, "Free Town", "town/nature/free");
};

IconTemplates.prototype.getHumanTown = function (unit) {
  const { quantity, quality } = unit.stats;

  return this.getBase(
    unit,
    `[${unit.name}] | 👥 Quantity: [${quantity}] | 💪 Quality: [${quality}]`,
    "town/roman/2"
  );
};

IconTemplates.prototype.getAITown = function (unit) {
  return this.getBase(unit, `[${unit.name}]`, "town/barbarian/2");
};

IconTemplates.prototype.getIcon = function (unit) {
  const isTown = unit.typeTag === "Town";

  switch (unit.player) {
    case "human":
      if (isTown) {
        return this.getHumanTown(unit);
      }
      return unit.movements > 0
        ? this.getHumanMob(unit)
        : this.getUsedHumanMob(unit);

    case "ai":
      return isTown ? this.getAITown(unit) : this.getAIMob(unit);

    default:
      return isTown ? this.getNeutralTown(unit) : this.getNeutralMob(unit);
  }
};
