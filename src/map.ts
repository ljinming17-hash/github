import Phaser from "phaser";
import { pixels } from "./art";
export const W = 4000,
  H = 1600;
type Prop = {
  key: string;
  left: number;
  top: number;
  right: number;
  bottom: number;
  feet: number;
  gap: number;
};
const props: Prop[] = [];
const blocks: number[][] = [],
  lights: number[][] = [],
  ponds: number[][] = [];
function atmosphere(scene: Phaser.Scene, arena = false) {
  for (const [x, y] of arena ? [] : lights) {
    const a = scene.add
      .rectangle(x * 4, y * 4, 6, 10, 0xffdd44, 0.65)
      .setDepth(scene.scene.key === "Start" ? -1 : y * 4 + 98);
    scene.tweens.add({
      targets: a,
      alpha: 0.04,
      scale: 1.3,
      yoyo: true,
      duration: 900,
      repeat: -1,
    });
  }
  for (const [x, y] of arena ? [[155, 30]] : ponds)
    for (let j = 0; j < 11; j++) {
      const a = scene.add.rectangle(
        x * 4 + Math.sin(j * 5) * 109,
        y * 4 + Math.cos(j * 13) * 44,
        18,
        2,
        0xffffdd,
        0,
      );
      if (!arena) a.setDepth(scene.scene.key === "Start" ? -1 : y * 4 + 1);
      scene.tweens.add({
        targets: a,
        alpha: 0.9,
        scaleX: 0.3,
        x: "+=15",
        duration: 590 + j * 79,
        yoyo: true,
        repeat: -1,
      });
    }
  for (let i = 0; i < 23; i++) {
    const a = scene.add
      .rectangle(
        Math.random() * 1240,
        Math.random() * 730,
        9,
        4,
        i % 3 ? 0xffe3d2 : 0xf7ff89,
        0.8,
      )
      .setScrollFactor(0)
      .setDepth(arena ? 0 : 1200);
    scene.tweens.add({
      targets: a,
      x: "+=100",
      y: "+=184",
      angle: 260,
      alpha: 0,
      duration: 3500 + Math.random() * 3500,
      repeat: -1,
    });
  }
}
export function town(scene: Phaser.Scene) {
  if (!scene.textures.exists("town")) paint(scene);
  const walls = scene.physics.add.staticGroup();
  for (const [x, y, w, h] of blocks)
    walls.add(scene.add.zone(x * 4, y * 4, w * 4, h * 4));
  scene.add
    .image(0, 0, "town")
    .setOrigin(0)
    .setDisplaySize(W, H)
    .setDepth(-3000);
  for (const p of props)
    scene.add
      .image(p.left * 4, p.top * 4, p.key)
      .setOrigin(0)
      .setScale(2)
      .setDepth(p.feet * 4 - (scene.scene.key === "Start" ? 2000 : 0));
  atmosphere(scene);
  return walls;
}
export function battlefield(scene: Phaser.Scene) {
  if (!scene.textures.exists("arena")) paint(scene, true);
  scene.add.image(0, 0, "arena").setOrigin(0).setScale(2);
  atmosphere(scene, true);
}
function paint(scene: Phaser.Scene, arena = false) {
  const canvas = document.createElement("canvas");

  const width = (canvas.width = arena ? 640 : 2000),
    height = (canvas.height = arena ? 360 : 800);
  let c = canvas.getContext("2d")!;
  let { rect: R, oval: O, ball: B, line: L } = pixels(c);
  let seed = 31;
  const r = (n: number) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  const white = "#fff6cd",
    red = "#ff421e";
  const wood = "#693414",
    dark = "#342019",
    sun = "#ffda64",
    moss = "#215725";
  function at(x: number, y: number, draw: () => void) {
    c.save();
    c.translate(x * 2, y * 2);
    draw();
    c.restore();
  }
  function beam(x: number, y: number, w: number, h: number) {
    R(x, y, w, h, dark);
    R(x + 1, y + 1, w - 2, h - 2, wood);
    R(x + 2, y + 1, w - 4, h - 4, "#b86a26");
    R(x + 2, y + 1, w - 4, 1, "#ffd773");
    R(x + 1, y + 2, 1, h - 4, "#e59743");
    for (let i = 0; i < (w * h) / 36; i++)
      R(
        x + 2 + r(w - 5),
        y + 2 + r(h - 5),
        w > h ? 3 : 1,
        w > h ? 1 : 3,
        r(2) ? wood : "#dd8c35",
      );
  }
  function rock(x: number, y: number, w: number) {
    B(x, y, w, Math.ceil(w * 0.7), "#43445c", "#858994", "#e1dac4");
    R(x - w + 2, y, 3, 2, "#bab8ae");
    R(x + 1, y + 1, 3, 2, "#5d5863");
  }
  function bloom(x: number, y: number) {
    const pet = ["#ff824d", "#ff8ac0", "#ffefaa", "#ffcd20"][r(4)];
    for (let i = 0; i < 13; i++) {
      const a = x + r(17) - 8,
        h = y - r(7);
      R(a, h, 3, 4, moss);
      R(a, h - 1, 2, 2, "#78bc24");
    }
    for (let i = 0; i < 5; i++) {
      const a = x + r(16) - 8,
        h = y - r(8) - 4;
      R(a - 2, h, 5, 2, pet);
      R(a, h - 1, 2, 4, pet);
      R(a, h, 1, 1, "#fff");
    }
  }
  R(0, 0, width, height, "#77bd2a");
  for (let i = 0; i < (width * height) / 150; i++)
    O(
      r(width),
      r(height),
      5 + r(22),
      4 + r(10),
      ["#91cc28", "#67b52b", "#81c828", "#56ab32", "#75c02b"][r(5)],
    );
  for (let i = 0; i < (width * height) / 13; i++) {
    const x = r(width),
      y = r(height);
    R(
      x,
      y,
      1 + r(3),
      1 + r(2),
      ["#97d124", "#bcdc39", "#499927", "#609f22", "#9dc52e"][r(5)],
    );
    if (!r(5)) {
      R(x, y, 3, 1, "#369332");
      R(x + 1, y - 2, 1, 2, "#b7e133");
      R(x - 1, y - 1, 1, 1, "#d8eb49");
    }
  }
  for (let j = 0; j < (arena ? 16 : 410); j++) {
    const x = r(width),
      y = r(height);
    if (arena && y > 90 && y < 259) continue;
    for (let i = 0; i < 23; i++) {
      const u = x + r(26) - 13,
        v = y + r(10) - 6;
      O(u, v, 4, 3, "#1d6b26");
      O(u - 1, v - 2, 3, 2, "#409f1e");
      R(u - 2, v - 4, 3, 2, "#a1d622");
    }
    bloom(x, y);
    if (j % 2) bloom(x + 10, y + 2);
  }
  if (!arena) {
    // Staggered broken cobbles, with irregular grass margins.
    for (let y = 0; y < height; y += 8) {
      for (let x = -r(9); x < width;) {
        const w = 9 + r(12);
        const d = Math.min(
          Math.abs(y - 512 - 37 * Math.sin(x / 99)) * 0.8,
          ...[390, 1040, 1700].map((v) =>
            Math.abs(x - v - 23 * Math.cos(y / 55)),
          ),
        );
        if (d < 17 + r(10)) {
          const col = ["#a09e88", "#999889", "#b4ad96", "#a7a898"][r(4)];
          R(x + 1, y + 1, w - 1, 8, "#6a654f");
          R(x + 2, y, w - 4, 8, col);
          R(x, y + 2, w - 1, 5, col);
          R(x + 2, y, w - 5, 1, "#d6cead");
          R(x, y + 2, 1, 4, "#cbc6af");
          for (let j = 0; j < 6; j++)
            R(
              x + 2 + r(w - 4),
              y + 1 + r(6),
              2,
              1,
              ["#83816d", "#bab7a1", "#cac3a0"][r(3)],
            );
          if (!r(3)) R(x, y + 6, 3, 2, "#679527");
        } else if (d < 31) R(x, y, 3 + r(4), 2, "#c0bc4e");
        x += w;
      }
    }
  }
  for (let i = 0; i < (width * height) / 1250; i++) {
    const x = r(width),
      y = r(height);
    if (!arena && Math.abs(y - 512 - 37 * Math.sin(x / 99)) < 45) continue;
    if (!r(3)) bloom(x, y);
    else if (!r(5)) rock(x, y, 4 + r(5));
    else
      for (let j = 0; j < 5; j++) {
        R(x + r(9), y + r(5), 2, 2, r(2) ? "#fff578" : "#e5ee55");
      }
  }
  function fruit(x: number, y: number) {
    if (!arena) blocks.push([x, y - 2, 14, 6]);
    at(x, y, () => {
      O(2, 2, 42, 9, "#30681199");
      beam(-10, -38, 21, 41);
      for (const d of [-1, 1]) {
        L(-2, -22, d * 22, -35, wood, 6);
        L(0, -11, d * 15, 1, dark, 5);
        L(0, -11, d * 15, 1, "#9d5927", 3);
      }
      const leaves = [
        "#0b3926",
        "#10572a",
        "#14732b",
        "#329523",
        "#62b81b",
        "#9ad525",
        "#d3ea39",
      ];
      for (let j = 0; j < 190; j++) {
        const a = j * 2.4,
          t = Math.sqrt(1 - j / 190);
        const u = Math.cos(a) * t * 36,
          v = -45 + Math.sin(a) * t * 24;
        const k = Math.max(
          1,
          Math.min(5, Math.floor((-v - u * 0.21 + 4) / 12)),
        );
        O(u, v, 10, 8, leaves[k - 1]);
        O(u - 1, v - 2, 9, 7, leaves[k]);
        O(u - 4, v - 5, 5, 3, leaves[k + 1]);
        for (let z = 0; z < 18; z++)
          R(
            u - 9 + r(15),
            v - 9 + r(10),
            2 + r(3),
            1 + r(3),
            leaves[k + r(3) - 1],
          );
      }
      bloom(-17, 1);
      bloom(14, 3);
      for (const [u, v] of [
        [-30, -45],
        [-15, -58],
        [6, -63],
        [27, -48],
        [-6, -36],
        [18, -29],
        [-24, -28],
      ]) {
        L(u, v, u + 2, v - 10, wood, 2);
        R(u + 2, v - 9, 5, 3, "#bbda15");
        B(u, v, 6, 6, "#842013", x % 3 ? "#f43f13" : "#ffad13", "#ffe44b");
        R(u - 3, v - 3, 2, 2, "#fff");
      }
    });
  }
  function pond(x: number, y: number) {
    if (!arena) {
      blocks.push([x, y, 81, 38]);
      ponds.push([x, y]);
    }
    at(x, y, () => {
      for (const [i, col] of [
        "#436622",
        "#a67d37",
        "#f2d571",
        "#164d76",
        "#1474b7",
        "#258dd0",
      ].entries())
        O(0, 0, 97 - 3 * i, 51 - i * 2, col);
      for (let j = 0; j < 345; j++) {
        const a = r(162) - 81,
          v = r(80) - 40;
        if ((a * a) / 6600 + (v * v) / 1600 < 1) {
          R(a, v, 3 + r(6), 1, ["#50cfff", "#1370b2", "#92e4fe"][r(3)]);
          R(a + 3, v - 1, 2, 1, "#52bce9");
        }
      }
      for (let j = 0; j < 31; j++) {
        const a = j * 0.203,
          u = 91 * Math.cos(a),
          v = 48 * Math.sin(a);
        if (j % 3) rock(u, v, 4 + r(5));
        else bloom(u, v);
      }
      for (const a of [-53, -30, 37, 57]) {
        O(a, 13, 10, 5, moss);
        O(a, 11, 9, 4, "#80d62f");
        R(a - 3, 7, 7, 4, "#ff72ac");
        R(a - 1, 5, 3, 4, "#fff");
      }
    });
  }
  function lamp(x: number, y: number) {
    blocks.push([x, y - 4, 10, 11]);
    lights.push([x, y - 24]);
    at(x, y, () => {
      beam(-3, -66, 7, 67);
      beam(-13, -68, 27, 6);
      rock(0, 0, 7);
      B(0, -47, 11, 14, "#a41e0d", "#ff4117", "#ffb526");
      for (let k = -6; k <= 6; k += 4) R(k, -58, 1, 21, "#db280e");
      R(-7, -62, 14, 4, sun);
      R(-7, -36, 14, 3, sun);
      R(-2, -33, 4, 8, "#ff6924");
      L(-7, -49, 6, -49, sun, 2);
      R(-1, -55, 2, 13, sun);
    });
  }
  function house(x: number, y: number) {
    blocks.push([x, y - 11, 70, 24]);
    at(x, y, () => {
      O(3, 2, 91, 18, "#2f571490");
      R(-71, -64, 142, 66, dark);
      R(-68, -62, 136, 60, "#efc580");
      for (let i = 0; i < 290; i++)
        R(r(132) - 66, -r(47), 3, 2, r(2) ? "#d6a255" : "#fff0a9");
      for (const a of [-69, -23, 17, 63]) beam(a, -55, 7, 56);
      for (const a of [-45, 45]) {
        beam(a - 14, -42, 29, 25);
        R(a - 10, -38, 21, 17, "#26627d");
        R(a - 9, -34, 19, 12, "#75dfea");
        R(a - 1, -39, 3, 20, wood);
        R(a - 11, -32, 23, 2, wood);
        beam(a - 15, -18, 31, 8);
        bloom(a, -16);
      }
      beam(-16, -42, 33, 44);
      for (let a = -12; a < 16; a += 6) R(a, -39, 1, 37, wood);
      R(7, -23, 4, 4, dark);
      R(7, -23, 3, 2, sun);
      for (let i = 0; i < 3; i++) {
        R(-23 - i * 2, i * 4, 46 + i * 4, 5, "#56534c");
        R(-23 - i * 2, i * 4, 46 + i * 4, 3, "#c1b59e");
      }
      const straw = x !== 275;
      for (let j = 0; j < 57; j++) {
        const h = 60 + Math.floor(j * 0.61);
        for (let i = -h; i <= h; i++) {
          const y = -103 + j + Math.floor((1 - Math.abs(i) / h) * 6);
          const palette = straw
            ? ["#773811", "#b76312", "#db891e", "#f2b52b", "#ffe45a"]
            : ["#1a2437", "#374354", "#5c687c", "#828b96", "#c5cfd5"];
          const k =
            j > 51 || Math.abs(i) > h - 4
              ? 0
              : straw
                ? 1 + r(4)
                : j % 10 === 0 || i % 10 === 0
                  ? 1
                  : 2 + r(2);
          R(i, y, 1, 4, palette[k]);
        }
      }
      if (straw)
        for (let j = 0; j < 550; j++) {
          const a = r(141) - 70,
            v = -92 + r(43);
          L(a, v, a - 2, v + 5, r(2) ? "#ffdb51" : "#b56914");
        }
      beam(-65, -108, 130, 9);
      for (const d of [-1, 1]) {
        R(d * 78 - 1, -46, 3, 20, wood);
        B(d * 78, -28, 7, 10, "#98150c", "#fc3920", sun);
        bloom(d * 64, 3);
      }
    });
  }
  function fence(x: number, y: number, stone = false) {
    blocks.push([x, y - 2, 46, 7]);
    at(x, y, () => {
      for (const v of [-16, -6]) beam(-48, v, 96, 6);
      for (let a = -46; a <= 46; a += 18) {
        beam(a - 4, -22, 9, 26);
        R(a, -15, 2, 2, dark);
        if (stone) rock(a, 0, 7);
      }
    });
  }
  function decor(x: number, y: number, i: number) {
    blocks.push([x, y - 3, [26, 37, 36, 21, 6, 22][i], 9]);
    at(x, y, () => {
      O(2, 1, 39, 7, "#21472588");
      if (i === 0) {
        R(-28, -46, 56, 47, wood);
        R(-26, -44, 52, 43, "#ffe599");
        beam(-9, -28, 19, 30);
        for (const d of [-1, 1]) B(d * 18, -22, 6, 7, wood, "#60cbe8", white);
        B(0, -55, 44, 31, "#971a19", "#ee361d", "#ff793e");
        for (let k = 0; k < 180; k++) {
          const u = r(72) - 36,
            v = r(43) - 77;
          if ((u * u) / 1720 + (v + 55) ** 2 / 760 < 1)
            R(u, v, 2, 2, v > -45 ? "#c52a18" : "#ff612a");
        }
        for (const a of [-33, -16, 5, 24, 34])
          O(a, -50 - r(17), 5, 4, "#ffebc7");
        for (const d of [-1, 1]) bloom(d * 29, 1);
      } else if (i === 1) {
        for (const d of [-1, 1]) beam(d * 32, -60, 6, 60);
        beam(-37, -21, 78, 23);
        for (let a = -40; a < 40; a += 10) {
          R(a, -62, 10, 24, a % 20 ? "#fff3af" : "#e5331c");
          O(a + 5, -38, 5, 4, a % 20 ? "#d4a96a" : "#9f2617");
        }
        for (let j = 0; j < 24; j++)
          B(-33 + r(66), -21 - r(7), 4, 4, wood, j % 3 ? red : sun, white);
      } else if (i === 2)
        for (const a of [-28, 0, 28]) {
          R(a - 6, -18, 12, 19, "#67635d");
          B(a, a ? -11 : -25, a ? 10 : 19, 8, "#585555", "#b4b5a6", "#ebe6ce");
        }
      else if (i === 3) {
        beam(-20, -24, 41, 25);
        R(-20, -15, 41, 4, sun);
        R(-4, -17, 8, 10, sun);
        R(-1, -14, 3, 5, dark);
      } else if (i === 4) {
        beam(-3, -39, 7, 40);
        beam(-25, -42, 50, 20);
        R(-16, -34, 28, 4, dark);
        L(6, -39, 14, -32, dark, 3);
        L(6, -26, 14, -32, dark, 3);
      } else {
        for (let j = 0; j < 4; j++)
          R(-22 + j * 3, -j * 5, 44 - 6 * j, 5, j % 2 ? "#bebbac" : "#737568");
        B(0, -29, 14, 20, "#525866", "#959e9c", white);
        B(0, -51, 18, 16, "#555d64", "#a3a599", "#e5e2cf");
        for (const d of [-1, 1]) {
          R(d * 7 - 2, -52, 4, 6, dark);
          L(d * 5, -21, d * 29, -45, "#696c6d", 6);
          bloom(d * 20, 4);
        }
      }
    });
  }
  if (arena) {
    pond(155, 30);
    for (const [x, y] of [
      [14, 29],
      [66, 23],
      [231, 28],
      [273, 24],
      [312, 78],
      [318, 32],
      [-8, 82],
      [8, 153],
      [310, 159],
      [123, 170],
      [219, 178],
    ])
      fruit(x, y);
    scene.textures.addCanvas("arena", canvas);
    return;
  }
  scene.textures.addCanvas("town", canvas);
  const mini = document.createElement("canvas");
  mini.width = 768;
  mini.height = 312;
  const preview = mini.getContext("2d")!;
  preview.drawImage(canvas, 0, 0, 768, 312);
  preview.scale(0.768, 0.78);
  // Layout units are four world pixels. Keep the whole silhouette clear,
  // while physics only blocks the solid base of each prop.
  function place(
    x: number,
    y: number,
    half: number,
    up: number,
    down: number,
    draw: () => void,
    gap = 2,
    feet = y,
  ) {
    const p = {
      key: "prop-" + props.length,
      left: x - half,
      top: y - up,
      right: x + half,
      bottom: y + down,
      gap,
      feet,
    };
    if (
      props.some((a) => {
        const pad = Math.max(a.gap, gap);
        return (
          p.left < a.right + pad &&
          p.right + pad > a.left &&
          p.top < a.bottom + pad &&
          p.bottom + pad > a.top
        );
      })
    )
      return;
    const tile = document.createElement("canvas");
    tile.width = half * 4;
    tile.height = (up + down) * 2;
    c = tile.getContext("2d")!;
    c.translate(-p.left * 2, -p.top * 2);
    ({ rect: R, oval: O, ball: B, line: L } = pixels(c));
    draw();
    scene.textures.addCanvas(p.key, tile);
    preview.drawImage(tile, p.left, p.top, half * 2, up + down);
    props.push(p);
  }
  function wheel() {
    at(104, 315, () => {
      for (let j = 0; j < 12; j++) {
        const t = (j * Math.PI) / 6,
          u = 37 * Math.cos(t),
          v = 37 * Math.sin(t);
        L(0, 0, u, v, dark, 6);
        L(0, 0, u, v, "#ba692a", 3);
        L(0, 0, u, v, "#f5b345");
        beam(u - 7, v - 4, 14, 8);
      }
      for (let i = 0; i < 360; i++) {
        const t = (i * Math.PI) / 180;
        R(36 * Math.cos(t) - 3, 36 * Math.sin(t) - 3, 7, 7, wood);
        R(34 * Math.cos(t), 34 * Math.sin(t), 2, 2, "#e78f34");
      }
      for (let i = 0; i < 360; i++) {
        const t = (i * Math.PI) / 180;
        R(34 * Math.cos(t), 34 * Math.sin(t), 2, 2, "#e78f34");
      }
      B(0, 0, 9, 9, wood, "#d37922", sun);
    });
  }
  for (const x of [112, 275, 445, 765])
    place(x, 199, 59, 57, 15, () => house(x, 199), 7);
  for (const [x, y] of [
    [90, 325],
    [344, 325],
    [640, 325],
    [920, 325],
    [369, 173],
    [610, 116],
    [885, 92],
  ]) {
    place(
      x,
      y,
      51,
      30,
      28,
      () => {
        pond(x, y);
        if (x === 90) wheel();
      },
      2,
      y + 22,
    );
  }
  for (const [x, y, i] of [
    [45, 282, 0],
    [309, 256, 1],
    [220, 366, 2],
    [170, 380, 3],
    [388, 222, 4],
    [159, 126, 5],
  ]) {
    place(x, y, 24, [46, 34, 21, 16, 24, 36][i], 7, () => decor(x, y, i));
  }
  for (const x of [105, 251]) place(x, 286, 10, 36, 5, () => lamp(x, 286));
  const rail = (x: number, y: number, stone = false) =>
    place(x, y, 34, 12, 5, () => fence(x, y, stone));
  rail(108, 233);
  rail(255, 227);
  rail(316, 371, true);
  rail(110, 377);
  const tree = (x: number, y: number) =>
    place(x, y, 29, 41, 9, () => fruit(x, y));
  for (const [x, y] of [
    [22, 219],
    [172, 331],
    [262, 334],
    [189, 144],
    [90, 125],
    [274, 125],
    [367, 255],
    [28, 382],
    [230, 390],
    [340, 281],
    [410, 317],
  ])
    tree(x, y);
  for (let x = 32; x < 1000; x += 65) {
    if ([195, 520, 850].some((a) => Math.abs(x - a) < 32)) continue;
    for (const y of [45, 106, 204, 332, 386]) tree(x, y + r(5));
    if (x > 350) {
      rail(x, 294, x > 700);
      const i = r(6);
      place(x, 158, 24, 45, 7, () => decor(x, 158, i));
    }
  }
  for (const [x, y] of [
    [36, 155],
    [68, 192],
    [190, 185],
    [218, 188],
    [225, 231],
    [256, 237],
    [366, 312],
    [56, 232],
    [39, 369],
    [323, 139],
    [130, 345],
    [154, 175],
    [130, 299],
    [45, 103],
    [400, 393],
  ])
    tree(x, y);
  scene.textures.addCanvas("overview", mini);
}
