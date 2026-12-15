import Player from "./Player.js";

export default function Human(boardManager, boardPainter, browserUtils) {
  Player.call(this, boardManager, boardPainter, browserUtils);
  this.name = "human";
}

Human.prototype = Object.create(Player.prototype);

Human.prototype.setGold = function (gold) {
  this.gold = gold;
  document.getElementById("gold").value = this.gold;
};
