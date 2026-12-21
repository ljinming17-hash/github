import Phaser from "phaser";
import beasts from "./data/beasts.json";
export { key, read } from "./game";
export class Base extends Phaser.Scene {
  label(x: number, y: number, t: string, size = 26, color = "#fffbd0") {
    return this.add
      .text(x, y, t, {
        fontFamily: "Microsoft YaHei, sans-serif",
        fontSize: size,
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
    const a = this.add.container(x, y);
    const col = parseInt(beasts[id].color.slice(1), 16);
    a.add(this.add.ellipse(0, 0, 54, 14, 0x184335, 0.55));
    const dot = (x: number, y: number, w: number, h: number, c: number) =>
      a.add(this.add.rectangle(x, y, w, h, c));
    const dark = 0x352038;
    for (const d of [-1, 1]) {
      if (id === 5)
        for (let j = 0; j < 6; j++)
          dot(
            d * (23 + j * 4),
            -29 - j * 2,
            5,
            26 - j * 3,
            j % 2 ? col : 0x723e9d,
          );
      if (id === 2)
        for (let j = 0; j < 6; j++)
          dot(17 + j * 4, -12 - j * 5, 11, 14, j > 3 ? 0xffedac : col);
      if (id !== 3) {
        const h = id === 1 ? 34 : 18;
        dot(d * 14, -47, 13, h, dark);
        dot(d * 14, -47, 8, h - 6, col);
        dot(d * 14, -47, 4, h - 11, id === 1 ? 0xff9586 : 0xffda67);
      }
      dot(d * 14, -6, 16, 12, dark);
      dot(d * 14, -7, 12, 7, col);
    }
    for (let j = -5; j <= 5; j++) {
      const w = 52 - 2 * Math.max(0, Math.abs(j) - 2) ** 2;
      dot(0, -26 + j * 4, w, 4, dark);
      if (Math.abs(j) < 5)
        dot(0, -26 + j * 4, w - 8, 4, j > 2 ? 0xffedc3 : col);
    }
    for (const d of [-1, 1]) {
      dot(d * 10, -25, 6, 11, dark);
      dot(d * 11, -28, 3, 4, 0xffffff);
      dot(d * 16, -18, 6, 4, 0xff8982);
    }
    dot(0, -18, 6, 3, dark);
    dot(0, -39, 10, 5, id === 3 ? 0x046da9 : 0xfff4b5);
    return a;
  }
  person(x: number, y: number, color: string, style = 0) {
    const a = this.add.container(x, y);
    a.add(this.add.ellipse(0, -3, 46, 14, 0x19392d, 0.45));
    const hair = [0x292034, 0x49251d, 0x252332, 0x43244b, 0x573921][style % 5];
    for (const d of [-1, 1])
      if (style % 4)
        a.add(
          this.add.rectangle(
            d * 20,
            style === 1 ? -52 : -32,
            12,
            style === 2 ? 34 : 16,
            hair,
          ),
        );
    const pal: Record<string, number> = {
      h: hair,
      b: 0x100f19,
      f: 0xffcd91,
      c: parseInt(color.slice(1), 16),
      g: 0xffd440,
      w: 0xffffef,
      r: 0xed8861,
      l: 0x635574,
    };
    const rows = [
      "    bbbb    ",
      "   bhhhhb   ",
      "  bccggccb  ",
      " bhhhhhhhhb ",
      "bhllhhhhhhhb",
      "bhhhhfhhfhhb",
      "bhhffffffhhb",
      "bhffbffbffhb",
      "bhffbffbffhb",
      " bhrffffrhb ",
      "  bbffffbb  ",
      "  bcwffwcb  ",
      " bcccwcwccb ",
      " bfcggggcfb ",
      "  bccwwccb  ",
      "   bb  bb   ",
    ];
    const pixels = rows.map((row, j) =>
      [...row].map((v, i) => {
        const dot = this.add
          .rectangle((i - 5.5) * 4, j * 4 - 62, 4, 4, pal[v] || 0)
          .setVisible(v !== " ");
        a.add(dot);
        return dot;
      }),
    );
    let last = "";
    function pose(dir: string, step: number) {
      if (last === dir + step) return;
      last = dir + step;
      rows.forEach((row, j) =>
        [...row].forEach((v, i) => {
          let col = v;
          if (j >= 5 && j <= 10 && v !== " ") {
            if (
              dir === "up" ||
              (dir === "left" && i > 5) ||
              (dir === "right" && i < 6)
            )
              col = "h";
          }
          const sign = i < 6 ? -1 : 1;
          pixels[j][i]
            .setFillStyle(pal[col] || 0)
            .setY(
              j * 4 -
                62 -
                (j === 15 ? Math.max(0, step * sign) * 4 : Math.abs(step) * 2),
            );
        }),
      );
    }
    return Object.assign(a, { pose });
  }
}
