import Phaser from "phaser";
import schools from "./data/schools.json";
export const key = "yuyi-changan-1";
export type Save = {
  version: number;
  name: string;
  id: number;
  level: number;
  x: number;
  y: number;
};
export function read(): Save | null {
  try {
    const { version, name, id, level, x, y } = JSON.parse(
      localStorage.getItem(key) || "null",
    );
    if (
      typeof name !== "string" ||
      !name.trim() ||
      !Number.isInteger(id) ||
      !schools[id] ||
      !Number.isInteger(level) ||
      level < 1
    )
      return null;
    if (version === undefined)
      return { version: 2, name, id, level, x: 800, y: 1040 };
    if (
      version === 2 &&
      x >= 0 &&
      x <= 1600 &&
      y >= 0 &&
      y <= 2080 &&
      Number.isFinite(x + y)
    )
      return { version, name, id, level, x, y };
  } catch {}
  return null;
}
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
  person(x: number, y: number, color: string, style = 0) {
    const a = this.add.container(x, y);
    a.add(this.add.ellipse(0, -3, 46, 14, 0x19392d, 0.45));
    const hair = [0x292034, 0x49251d, 0x252332, 0x43244b, 0x573921][style % 5];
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
      "bhfbffffbfhb",
      "bhfbffffbfhb",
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
