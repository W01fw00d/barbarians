import Player from "./Player.js";

export default function Human(board) {
  Player.call(this, board);
  this.name = "human";
}

Human.prototype = Object.create(Player.prototype);
