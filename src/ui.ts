import Phaser from "phaser";
import { density, avatar, pixels } from "./art";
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
  icon(x: number, y: number, i: number, round = false) {
    const key = "icon-" + i + round;
    if (!this.textures.exists(key)) {
      const tex = this.textures.createCanvas(key, 24, 24)!,
        { rect: r, oval: o, line: l } = pixels(tex.context);
      const gold = "#ffcb52",
        dark = "#2b1510",
        white = "#fffbce";
      [dark, "#ae6526", gold, "#562912", "#271c1a"].forEach((col, j) => {
        if (round) o(12, 12, 11 - j, 11 - j, col);
        else r(j, j, 24 - j * 2, 24 - j * 2, col);
      });
      const col = [
        "#74ebff",
        "#418aff",
        "#5bef67",
        "#c475ff",
        "#ff9034",
        "#ff6048",
        "#ffdf63",
      ][i];
      if (i === 0) {
        l(6, 16, 16, 6, col, 3);
        l(7, 13, 11, 17, gold, 2);
        l(10, 13, 17, 6, white);
      }
      if (i === 1) {
        for (let j = 0; j < 11; j++) {
          const d = Math.floor(Math.max(0, j - 5) * 0.85);
          r(6 + d, 6 + j, 12 - 2 * d, 1, col);
        }
        r(11, 7, 2, 10, white);
        r(8, 10, 8, 2, white);
      }
      if (i === 2 || i === 5) {
        r(6, 10, 12, 4, col);
        r(10, 6, 4, 12, col);
        r(7, 11, 10, 1, white);
        r(11, 7, 1, 10, white);
      }
      if (i === 3 || i === 6) {
        for (let j = 0; j < 6; j++) {
          r(11 - j, 6 + j, 2 + 2 * j, 1, col);
          r(11 - j, 17 - j, 2 + 2 * j, 1, col);
        }
        r(10, 9, 2, 4, white);
        r(12, 12, 2, 2, dark);
      }
      if (i === 4) {
        o(12, 14, 5, 4, col);
        for (const a of [6, 10, 14, 18]) o(a, a % 6 ? 7 : 10, 1, 2, gold);
      }
      tex.refresh();
    }
    return this.add.image(x, y, key).setScale(round ? 4 : 2);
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
