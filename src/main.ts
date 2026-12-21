import Battle from "./scenes/Battle";
import Phaser from "phaser";
import Start from "./scenes/Start";
import Choose from "./scenes/Choose";
import City from "./scenes/City";
new Phaser.Game({
  parent: "game",
  type: Phaser.CANVAS,
  width: 1280,
  height: 720,
  physics: { default: "arcade" },
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  dom: { createContainer: true },
  scene: [Start, Choose, City, Battle],
});
