function Human(map, mapPainter, browserUtils) {
  Player.call(this, map, mapPainter, browserUtils);
  this.name = "human";
}

Human.prototype = Object.create(Player.prototype);

Human.prototype.setGold = function (gold) {
  this.gold = gold;
  document.getElementById("gold").value = this.gold;
};
