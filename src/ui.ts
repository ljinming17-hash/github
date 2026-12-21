import Phaser from "phaser";
import { density, avatar, brush } from "./art";
export { key, read } from "./game";
export class Base extends Phaser.Scene {
  init() {
    this.cameras.main.setOrigin(0, 0).setZoom(density);
  }
  label(x: number, y: number, t: string, size = 26, color = "#fffbd0") {
    return this.add
      .text(x, y, t, {
        fontFamily: "Microsoft YaHei, monospace",
        fontSize: size,
        resolution: density,
        fontStyle: "bold",
        color,
        stroke: "#1b1014",
        strokeThickness: 3,
      })
      .setOrigin(0.5);
  }
  button(x: number, y: number, t: string, fn: () => void, on = true, w = 286) {
    const b = this.add
      .rectangle(x, y, w, 76, on ? 0x774321 : 0x596869)
      .setStrokeStyle(4, 0xffde78);
    this.label(x, y, t, 32, on ? "#fffbc1" : "#a9b5af");
    if (on) b.setInteractive({ useHandCursor: true }).on("pointerdown", fn);
  }
  icon(x: number, y: number, i: number) {
    const key = "icon-" + i;
    if (!this.textures.exists(key)) {
      const tex = this.textures.createCanvas(key, 48, 48)!;
      const { box, grad, oval: o, path, line } = brush(tex.context, 1.8);
      box(1, 1, 46, 46, grad(0, 0, 0, 46, "#ffdf87", "#965326", "#e5a449"), 6);
      box(5, 5, 38, 38, "#513328", 4);
      const gold = "#ffd376";
      if (i === 4) {
        o(24, 29, 11, 8, "#ed9841", true);
        for (const a of [12, 20, 28, 36]) o(a, a % 12 ? 15 : 21, 3, 4, gold);
      } else if (i === 5) {
        path("M19 10H29V19H38V29H29V38H19V29H10V19H19Z", "#ed5140");
        line("M13 21h8v-9", "#ffe1a5", 2);
      } else {
        path("M10 14L20 10L29 14L38 10V34L29 38L20 34L10 38Z", gold);
        line("M20 11V34M29 14V37", "#b97a33", 2);
        line("M13 30Q21 19 26 24T35 17", "#6a9559", 3);
      }
      tex.refresh();
    }
    return this.add.image(x, y, key);
  }
  monsterMark(x: number, y: number) {
    const a = this.add.container(x, y);
    for (const d of [-1, 1])
      a.add(
        this.add
          .triangle(7 * d, -6, 0, 10, 5, 0, 10, 10, 0xffb835)
          .setStrokeStyle(1, 0x502237),
      );
    a.add(this.add.ellipse(0, 0, 21, 16, 0xac3025).setStrokeStyle(2, 0x512036));
    for (const d of [-1, 1])
      a.add(this.add.ellipse(4 * d, 0, 6, 3, 0xffef84).setRotation(-d * 0.5));
    return a;
  }
  beast(x: number, y: number, id: number) {
    return avatar(this, x, y, id);
  }
  person(x: number, y: number, color: string, style = 0) {
    return avatar(this, x, y, style, color);
  }
}
