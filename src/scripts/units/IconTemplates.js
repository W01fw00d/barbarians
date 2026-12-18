import { getUnitDomId } from "../browser/domIds.js";

//TODO all this should probably go into browser/
export default function IconTemplates() {}

IconTemplates.prototype.getBase = (unit, title, img, draggable = false) => {
  const id = getUnitDomId(unit);

  return (
    `<a id="tooltip${id}" ` +
    `class="icon-wrapper" ` +
    `href="#" ` +
    `title="${title}"${draggable ? ' draggable="true"' : ""}>` +
    `<img class="icon" id="icon${id}" src="./src/images/board/${img}.png"/>` +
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
  return this.getBase(unit, "Hungry wolfs", "mob/nature/wolves");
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
