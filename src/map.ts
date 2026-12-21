import Phaser from "phaser";
import { brush } from "./art";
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
      .circle(x * 4, y * 4, 28, 0xffb437, 0.15)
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
      const a = scene.add.ellipse(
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
      .ellipse(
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
      .setScale(4 / 3)
      .setDepth(p.feet * 4 - (scene.scene.key === "Start" ? 2000 : 0));
  atmosphere(scene);
  return walls;
}
export function battlefield(scene: Phaser.Scene) {
  if (!scene.textures.exists("arena")) paint(scene, true);
  scene.add
    .image(0, 0, "arena")
    .setOrigin(0)
    .setScale(4 / 3);
  atmosphere(scene, true);
}
function paint(scene: Phaser.Scene, arena = false) {
  const canvas = document.createElement("canvas");
  canvas.width = arena ? 960 : W * 0.75;
  canvas.height = arena ? 540 : H * 0.75;
  let c = canvas.getContext("2d")!;
  c.scale(3, 3);
  let { oval: o, line: l, box: b, grad: g, shadow, path, ink } = brush(c, 0.49);
  let seed = 31;
  const r = (n: number) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  function at(x: number, y: number, draw: () => void) {
    c.save();
    c.translate(x, y);
    draw();
    c.restore();
  }
  c.fillStyle = "#a4bd50";
  c.fillRect(0, 0, 1000, 400);
  for (let i = 0; i < 9800; i++)
    o(
      r(1000),
      r(400),
      3 + r(18),
      2 + r(10),
      ["#dfed4830", "#5080373b", "#dfd35e26"][i % 3],
    );
  for (let i = 0; i < 22000; i++) {
    const x = r(1000),
      y = r(400);
    l(
      "M" + x + " " + y + "l-1 -1.4m1 1.4l.6 -2m-.6 2l1.6 -.8",
      i % 2 ? "#44874572" : "#edfb7f85",
      0.32,
    );
    if (i % 14 === 0) {
      o(x, y - 1, 1.05, 0.87, ["#fffada", "#ff897e", "#ffe052"][r(3)]);
      o(x, y - 1, 0.37, 0.36, "#ef9d20");
    }
  }
  function wash() {
    const { width, height } = c.canvas;
    const frame = c.getImageData(0, 0, width, height),
      data = frame.data;
    for (let i = 0; i < data.length; i += 4) {
      const grain = r(19) - 9;
      for (let j = 0; j < 3; j++) data[i + j] = data[i + j] * 0.94 + grain + 8;
    }
    c.putImageData(frame, 0, 0);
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

    for (const [x, y] of [
      [47, 85],
      [91, 85],
      [47, 46],
      [47, 124],
      [259, 69],
      [237, 120],
    ]) {
      o(x, y, 26, 8, "#ffe8a631");
    }
    wash();
    scene.textures.addCanvas("arena", canvas);
    return;
  }
  const roads = [
    new Path2D(
      "M-30 256 C60 297 147 220 245 251 S370 281 440 249 S565 225 635 260 S740 265 804 251 S971 227 1030 261",
    ),
  ];
  for (const x of [195, 520, 850])
    roads.push(new Path2D("M" + x + " -30 c-48 84 50 128 0 226 s42 152 0 244"));
  for (let i = 0; i < 2300; i++) {
    const x = r(1000),
      y = r(400);
    for (let j = -3; j <= 3; j++)
      o(
        x + j * 0.7,
        y - r(3) * 0.6,
        0.55,
        1 + r(14) / 10,
        j % 2 ? "#527d34aa" : "#dbe366aa",
        false,
        j * 0.29,
      );
    if (i % 4 === 0)
      for (let j = 0; j < 4; j++)
        o(x + r(6) - 3, y - r(4), 0.9, 0.7, j % 2 ? "#fffac0" : "#e49352");
  }
  for (let j = 0; j <= 12; j++) {
    c.strokeStyle = j === 12 ? "#b5ac91" : "rgba(171,158,118,.18)";
    roads.forEach((p, i) => {
      c.lineWidth = (i ? 24 : 35) + 18 - j * 1.5;
      c.stroke(p);
    });
  }
  for (let j = 0; j < 41000; j++) {
    const x = r(1000),
      y = r(400);
    if (
      roads.some((p, i) => {
        c.lineWidth = (i ? 24 : 35) + r(16);
        return c.isPointInStroke(p, x * 3, y * 3);
      })
    ) {
      o(
        x,
        y,
        0.3 + r(10) * 0.36,
        0.2 + r(6) * 0.14,
        ["#73665740", "#f6deaf6a", "#d4bc8e66"][j % 3],
        false,
        0.14 * Math.sin(j),
      );
      if (j % 16 === 0) {
        o(x, y, 1.35, 0.75, "#726c5e");
        o(x - 0.2, y - 0.4, 1.1, 0.6, "#d4ccb3");
      }
    }
  }
  function fruit(x: number, y: number) {
    if (!arena) blocks.push([x, y - 2, 14, 6]);
    at(x, y, () => {
      shadow(0, 0, 24, 6);
      for (let j = 0; j < 70; j++) {
        const u = r(36) - 18,
          v = r(6) - 4;
        o(u, v, 1, 2 + r(3), j % 2 ? "#689033" : "#397737", false, Math.sin(j));
        if (j % 8 === 0) o(u, v - 1, 1, 0.8, "#ffe591");
      }
      path(
        "M-9 1 Q-3 -3 -5 -13 L-12 -22 L-4 -18 L0 -13 L10 -22 L6 -11 Q2 -2 10 1 Q5 3 1 0 L-2 3 L-3 0Z",
        g(-6, -11, 12, 1, "#ffc06a", "#96522b", "#603821"),
      );
      l("M-3 -11 Q0 -6 -4 -1 M2 -8 L2 -3", "#6a341c", 0.6);
      for (const [u, v, w] of [
        [0, -15, 14],
        [10, -21, 10],
        [-10, -21, 11],
        [2, -26, 12],
        [-4, -31, 9],
      ]) {
        for (let k = 0; k < 22; k++) {
          const t = k * 0.286;
          o(
            u + Math.cos(t) * w * 0.91,
            v + Math.sin(t) * w * 0.74,
            2 + r(16) / 10,
            1.7 + r(18) / 10,
            Math.sin(t) < -0.2 ? "#659537" : "#26582d",
            true,
          );
        }
        o(u, v, w, w * 0.86, "#224f34");
        o(
          u - 0.35,
          v - 1,
          w - 0.45,
          w * 0.8,
          g(u - 4, v - 6, 6, 13, "#cdd855", "#86ad31", "#467d30", "#244e35"),
        );
        for (let j = 0; j < 64; j++) {
          const t = j * 2.4,
            h = Math.sqrt(j / 64) * w * (0.8 + r(28) / 100),
            a = u + Math.cos(t) * h,
            z = v + Math.sin(t) * h * 0.8;
          o(
            a,
            z,
            1 + r(18) / 10,
            0.45 + r(8) / 10,
            z < v && a < u + 4 ? "#dbde55af" : "#32632888",
            false,
            j % 2 ? 0.46 : -0.46,
          );
        }
      }
      for (const [a, z] of [
        [-11, -25],
        [8, -28],
        [-3, -18],
        [13, -18],
        [0, -34],
        [-14, -17],
      ]) {
        l("M" + a + " " + z + "l1 -3", "#473223", 0.6);
        o(
          a,
          z,
          2.1,
          2.22,
          g(
            a - 1,
            z - 2,
            2,
            4,
            "#ffe885",
            x % 3 ? "#ff4522" : "#ffbd19",
            x % 3 ? "#b92322" : "#c16a09",
          ),
          true,
        );
        o(a - 0.65, z - 0.9, 0.64, 0.47, "#fffbd3");
      }
    });
  }
  const wood = "#99522a";
  function lamp(x: number, y: number) {
    blocks.push([x, y - 4, 10, 11]);
    lights.push([x, y - 24]);
    at(x, y, () => {
      shadow(0, 0, 7, 2);
      b(-1.25, -34, 2.5, 34, wood);
      b(-3, -3, 6, 4, "#838477");
      b(-6, -34, 12, 1.7, "#643820");
      l("M0 -20v7", "#ffb81a", 1);
      o(
        0,
        -24,
        6.3,
        7.5,
        g(-4, -30, 8, 12, "#ffc042", "#fa3517", "#a81a1b"),
        true,
      );
      for (const d of [-1, 1]) {
        b(-3, d * 7 - 25, 6, 2, "#ffba36");
        l("M0 -30 Q" + d * 7 + " -24 0 -18", "#ffad4866", 0.55);
      }
    });
  }
  function house(x: number, y: number) {
    blocks.push([x, y - 11, 70, 24]);
    at(x, y, () => {
      shadow(0, 0, 48, 11);
      b(-35, -35, 70, 36, g(0, -28, 2, 26, "#643321", "#d59049", "#f6c780"));
      for (let i = 0; i < 7; i++)
        l("M-35 " + -i * 4 + "h70", "#7d482886", 0.38);
      for (const a of [-33, -12, 12, 33]) {
        b(a - 1.6, -30, 3.2, 31, wood);
        l("M" + a + " -26 q-1 9 0 14 t0 11", "#eb9b50", 0.5);
      }
      for (const a of [-23, 23]) {
        b(a - 7, -21, 14, 14, g(a, -21, 2, 15, "#ed8328", "#ffed89"));
        for (let j = -4; j <= 4; j += 4)
          l("M" + (a + j) + " -21v14", wood, 0.8);
        l("M" + (a - 7) + " -15h14", wood, 1);
        b(a - 8, -8, 16, 2, wood);
      }
      b(-8, -23, 16, 23, "#352431");
      b(-11, -2, 22, 4, "#bcaf91");
      const straw = x === 112 || x > 400;
      path(
        "M-31 -52 L31 -52 Q35 -34 44 -28 Q0 -20 -44 -28 Q-35 -35 -31 -52Z",
        "#43343a",
      );
      for (let j = 0; j < 6; j++) {
        const w = 31 + j * 1.65;
        for (let k = -w; k < w - 0.1; k += 4) {
          const z = -51 + j * 4 - 2 * (k / w) ** 2;
          b(
            k,
            z,
            4.3,
            5.9,
            straw
              ? g(k, z, 2, 6, "#97501e", "#ffce52", "#b77526")
              : g(k, z, 3, 6, "#374559", "#91a5ad", "#405470"),
            1.2,
          );
          l("M" + (k + 1) + " " + (z + 1) + "v3", "#ffefbd88", 0.45);
        }
      }
      if (straw)
        for (let j = 0; j < 800; j++) {
          const z = r(23),
            a = r(64) - 32;
          l(
            "M" +
              a * (1 + z / 80) +
              " " +
              (z - 52) +
              "l" +
              a * 0.07 +
              " " +
              (4 + r(6)),
            ["#f9cb60", "#a2612c", "#df9e3f", "#ffde7e"][j % 4],
            0.28 + r(6) / 10,
          );
        }
      b(-34, -55, 68, 4, straw ? "#ad6b2c" : "#40566b");
      l("M-33 -54h66", "#f9d9a7", 0.58);
    });
  }
  function pond(x: number, y: number) {
    if (!arena) {
      blocks.push([x, y, 81, 38]);
      ponds.push([x, y]);
    }
    o(x, y, 49, 25, "#b9b54b");
    o(x, y, 47, 24, "#f0ce80");
    o(x, y, 45, 22, "#95793f");
    o(
      x,
      y + 0.7,
      44,
      21,
      g(x, y - 21, 2, 42, "#227d90", "#26bcc1", "#77e3cd", "#b4ead0"),
    );
    for (let i = 0; i < 52; i++) {
      const t = i * 2.4,
        h = Math.sqrt(i / 53);
      l(
        "M" +
          (x - 3 + 35 * Math.cos(t) * h) +
          " " +
          (y + 18 * Math.sin(t) * h) +
          "q2 -.7 4 0t3 0",
        "#e4ffff9c",
        0.38,
      );
      if (i % 2)
        o(
          x + 46 * Math.cos(t),
          y + 23 * Math.sin(t),
          1 + r(3),
          1 + r(2),
          "#948767",
          true,
        );
    }
    for (const a of [-19, 21, 28]) {
      o(x + a, y + 8, 5, 2.5, "#48ab54", true);
      for (let j = -1; j <= 1; j++)
        o(x + a + j, y + 6, 0.86, 2.3, "#ffafca", false, j * 0.58);
    }
  }
  function fence(x: number, y: number, stone = false) {
    blocks.push([x, y - 2, 46, 7]);
    shadow(x, y, 27, 3);
    for (const j of [-7, -3])
      b(x - 23, y + j, 46, 3, stone ? "#9aabaf" : "#c2793a");
    for (let j = -22; j <= 22; j += 11)
      b(
        x + j,
        y - 10,
        4,
        12,
        g(x + j, y, 4, 0, "#ffe0a4", stone ? "#8c8991" : wood),
      );
  }
  function decor(x: number, y: number, i: number) {
    blocks.push([x, y - 3, [26, 37, 36, 21, 6, 22][i], 9]);
    at(x, y, () => {
      shadow(0, 0, 19, 5);
      if (i === 0) {
        b(-13, -25, 26, 26, g(-10, -21, 12, 22, "#b97d47", "#ffebb1"), 6);
        b(-5, -14, 10, 15, wood, 5);
        o(2, -5, 1, 1, "#ffca42");
        for (const k of [-9, 9]) {
          o(k, -12, 2.6, 3.2, "#ffde67", true);
          l("M" + k + " -15v6", wood);
        }
        path(
          "M-22 -24 C-22 -43 12 -52 22 -25 Q23 -17 0 -18 Q-24 -17 -22 -24Z",
          g(-11, -42, 16, 24, "#ff9462", "#e34831", "#a12d30"),
        );
        for (const a of [-12, 0, 12]) o(a, a ? -27 : -35, 4, 3, "#fff5bf");
      } else if (i === 1) {
        for (const a of [-15, 15]) b(a, -28, 2, 29, wood);
        b(-18, -11, 38, 12, g(0, -11, 0, 12, "#a84e23", "#df923a"));
        for (const j of [-7, -3]) l("M-18 " + j + "h38", "#743621", 0.35);
        for (let j = -20; j < 20; j += 5)
          b(j, -32, 5, 13, j % 2 ? "#ffe6ae" : "#ec4e35", 2);
        for (let j = -14; j < 17; j += 6)
          o(
            j,
            -12,
            3,
            3,
            g(
              j - 1,
              -15,
              2,
              6,
              "#fff9a4",
              j % 4 ? "#ffbd11" : "#ff4622",
              "#af4118",
            ),
            true,
          );
      } else if (i === 2)
        for (const a of [0, -14, 14]) {
          b(a - 4, -10, 9, 11, "#697676");
          o(a, a ? -6 : -13, a ? 5 : 12, a ? 3 : 6, "#cbccb4", true);
        }
      else if (i === 3) {
        b(-10, -13, 21, 14, "#ae4523", 2);
        b(-10, -8, 21, 2, "#ffde37");
        b(-2, -9, 5, 6, "#ffe565");
      } else if (i === 4) {
        b(-2, -21, 5, 22, wood);
        b(-13, -22, 27, 12, "#eaa857");
        l("M-7 -16h15l-4 -3 M8 -16l-4 3", ink, 1.25);
      } else {
        b(-11, -7, 23, 8, "#657078");
        b(
          -8,
          -22,
          17,
          16,
          g(-8, -21, 15, 5, "#e8deb9", "#86968f", "#626b70"),
          4,
        );
        l("M-6 -18L2 -8 M6 -18L-2 -8", "#4a595b", 0.7);
        o(
          0,
          -25,
          10,
          9,
          g(-7, -32, 12, 15, "#fff2c8", "#aab4ac", "#556679"),
          true,
        );
        for (const a of [-4, 4]) o(a, -27, 1, 2, ink);
      }
    });
  }
  wash();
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
    tile.width = half * 6;
    tile.height = (up + down) * 3;
    c = tile.getContext("2d")!;
    c.setTransform(3, 0, 0, 3, -p.left * 3, -p.top * 3);
    ({ oval: o, line: l, box: b, grad: g, shadow, path, ink } = brush(c, 0.49));
    draw();
    wash();
    scene.textures.addCanvas(p.key, tile);
    preview.drawImage(tile, p.left, p.top, half * 2, up + down);
    props.push(p);
  }
  function wheel() {
    at(104, 315, () => {
      for (let i = 0; i < 10; i++) {
        c.rotate(Math.PI / 5);
        b(-1, -19, 2, 20, wood);
        b(-3, -21, 6, 4, "#c79a5b");
      }
      c.beginPath();
      c.arc(0, 0, 17, 0, 7);
      c.lineWidth = 3;
      c.strokeStyle = "#683916";
      c.stroke();
      o(0, 0, 4, 4, "#f1b84f", true);
    });
  }
  function guardian(x: number, y: number) {
    place(
      x,
      y,
      38,
      91,
      9,
      () => {
        blocks.push([x, y - 5, 56, 13]);
        at(x, y, () => {
          const stone = g(-16, -75, 30, 44, "#e0dbb0", "#b0ae92", "#686e61");
          shadow(0, 0, 30, 7);
          for (let j = 0; j < 3; j++)
            b(
              -30 + j * 4,
              -6 - j * 6,
              60 - j * 8,
              7,
              g(0, -6 - j * 6, 0, 7, "#dbd6b5", "#787c6c", "#555e50"),
            );
          path("M-18 -19L-12 -51L-22 -60L21 -60L13 -48L20 -19Z", stone);
          for (const d of [-1, 1]) {
            c.save();
            c.scale(d, 1);
            path("M2 -51L11 -57L23 -54L29 -42L14 -44L6 -37Z", stone);
            o(17, -39, 7, 11, stone, true, 0.38);
            l("M5 -43L2 -23M11 -38L14 -21", "#565747", 1.3);
            o(10, -20, 10, 4, stone, true);
            c.restore();
          }
          o(0, -65, 15, 16, stone, true);
          path(
            "M-16 -61L-22 -82L-12 -77L0 -88L12 -77L21 -82L16 -61L9 -69L0 -64L-10 -69Z",
            stone,
          );
          l(
            "M-10 -63L-4 -61M10 -63L4 -61M0 -60L-2 -56H2M-4 -54H4",
            "#464a42",
            1.4,
          );
          path("M-4 -34L0 -14L4 -34L2 -47H-2Z", "#d1cba8");
          b(-12, -39, 24, 4, stone);
          for (let j = 0; j < 58; j++)
            o(
              r(46) - 23,
              -r(3) - 6 - (j % 3) * 6,
              1 + r(4),
              0.8 + r(2),
              "#698136aa",
            );
        });
      },
      5,
    );
  }
  guardian(275, 201);
  guardian(601, 201);
  place(915, 205, 78, 96, 10, () => {
    blocks.push([915, 197, 130, 20]);
    at(915, 205, () => {
      path("M-71 0L-65 -55L-25 -84L14 -92L56 -73L72 -34L73 0Z", "#454637");
      for (let i = 0; i < 54; i++) {
        const a = i * 0.19,
          x = Math.cos(a) * 53,
          y = -28 - Math.sin(a) * 40;
        if (y > -12) continue;
        at(x, y, () => {
          c.rotate(a);
          path(
            "M-16 -9L-6 -19L12 -17L21 -4L18 9L6 15L-10 12L-18 4Z",
            g(-14, -14, 16, 27, "#8b924b", "#68604b", "#36372f"),
          );
          l("M-15 -8L-6 -17L10 -16M-6 -16L-3 -7L-8 -3", "#b8ae7877", 1);
          for (let k = 0; k < 16; k++)
            o(r(23) - 11, r(12) - 15, r(4) + 1, 1, "#878d46aa");
        });
      }
      path(
        "M-38 0Q-32 -51 -6 -58Q31 -59 37 0Z",
        g(0, -20, 0, 24, "#211e27", "#645c45", "#b3a06f"),
      );
      for (let j = 0; j < 35; j++)
        o(r(80) - 40, -r(12) - 70, 6, 3, "#637734aa");
    });
  });
  for (const x of [112, 445, 765])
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
  scene.textures.addCanvas("overview", mini);
}
