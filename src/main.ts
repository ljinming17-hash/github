import { density } from "./art";
import Battle from "./scenes/Battle";
import Phaser from "phaser";
import Start from "./scenes/Start";
import Choose from "./scenes/Choose";
import City from "./scenes/City";
new Phaser.Game({
  parent: "game",
  type: Phaser.CANVAS,
  width: 1280 * density,
  height: 720 * density,
  physics: { default: "arcade", arcade: { fixedStep: false } },
  pixelArt: false,
  antialias: true,
  roundPixels: false,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  dom: { createContainer: true },
  scene: [Start, Choose, City, Battle],
});
