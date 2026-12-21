import Phaser from "phaser";
import { density, avatar } from "./art";
export { key, read } from "./game";
export class Base extends Phaser.Scene {
  init() {
    this.cameras.main.setOrigin(0, 0).setZoom(density);
  }
  label(x: number, y: number, t: string, size = 26, color = "#fffbd0") {
    return this.add
      .text(x, y, t, {
        fontFamily: "Microsoft YaHei, sans-serif",
        fontSize: size,
        resolution: density,
        fontStyle: "bold",
        color,
        stroke: "#142b29",
        strokeThickness: 4,
      })
      .setOrigin(0.5);
  }
  button(x: number, y: number, t: string, fn: () => void, on = true, w = 286) {
    const b = this.add
      .rectangle(x, y, w, 76, on ? 0x12675e : 0x596869)
      .setStrokeStyle(4, 0xffde78);
    this.label(x, y, t, 32, on ? "#fffbc1" : "#a9b5af");
    if (on) b.setInteractive({ useHandCursor: true }).on("pointerdown", fn);
  }
  beast(x: number, y: number, id: number) {
    return avatar(this, x, y, id);
  }
  person(x: number, y: number, color: string, style = 0) {
    return avatar(this, x, y, style, color);
  }
}
