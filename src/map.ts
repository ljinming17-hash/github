import Phaser from "phaser";
import { brush } from "./art";
export const W = 4000,
  H = 1600;
const blocks: number[][] = [],
  lights: number[][] = [],
  ponds: number[][] = [];
function atmosphere(scene: Phaser.Scene, arena = false) {
  for (const [x, y] of arena ? [] : lights) {
    const a = scene.add.circle(x * 4, y * 4, 28, 0xffb437, 0.15);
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
  scene.add.image(0, 0, "town").setOrigin(0).setDisplaySize(W, H);
  atmosphere(scene);
  return walls;
}
export function battlefield(scene: Phaser.Scene) {
  if (!scene.textures.exists("arena")) paint(scene, true);
  scene.add.image(0, 0, "arena").setOrigin(0).setScale(0.5);
  atmosphere(scene, true);
}
function paint(scene: Phaser.Scene, arena = false) {
  const canvas = document.createElement("canvas");
  canvas.width = arena ? 2560 : W * 2;
  canvas.height = arena ? 1440 : H * 2;
  const c = canvas.getContext("2d")!;
  c.scale(8, 8);
  const {
    oval: o,
    line: l,
    box: b,
    grad: g,
    shadow,
    path,
    ink,
  } = brush(c, 0.49);
  let seed = 31;
  const r = (n: number) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  function at(x: number, y: number, draw: () => void) {
    c.save();
    c.translate(x, y);
    draw();
    c.restore();
  }
  c.fillStyle = "#88c744";
  c.fillRect(0, 0, 1000, 400);
  for (let i = 0; i < 9800; i++)
    o(
      r(1000),
      r(400),
      3 + r(18),
      2 + r(10),
      ["#dfed4830", "#238a432b", "#a7ee462f"][i % 3],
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
  if (arena) {
    pond(155, 30);
    for (const [x, y] of [
      [14, 29],
      [56, 22],
      [99, 33],
      [217, 28],
      [257, 24],
      [295, 34],
      [322, 63],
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
  for (const [i, p] of roads.entries()) {
    const w = i ? 26 : 38;
    for (const [d, col] of [
      [13, "#c4c55366"],
      [8, "#dec36a99"],
      [4, "#d5ad68"],
      [1, "#ac935c"],
      [0, "#918c76"],
    ] as const) {
      c.strokeStyle = col;
      c.lineWidth = w + d;
      c.stroke(p);
    }
  }
  const onRoad = (x: number, y: number) =>
    roads.some((p, i) => {
      c.lineWidth = i ? 26 : 38;
      return c.isPointInStroke(p, x * 8, y * 8);
    });
  for (let y = -2; y < 405; y += 5.2)
    for (let x = -r(11); x < 1000;) {
      const w = 5 + r(8);
      if (onRoad(x + w / 2, y + 2)) {
        const h = 4.6 + r(5) / 10;
        b(
          x,
          y,
          w - 0.25,
          h,
          ["#c6be9d", "#d3caaa", "#bab798", "#d2c5a4", "#bfb9a3"][r(5)],
          0.8,
          false,
        );
        l(
          "M" + (x + 0.8) + " " + (y + 0.48) + "h" + (w - 2),
          "#ffefcaaf",
          0.35,
        );
        if (r(12) === 0)
          l(
            "M" + (x + w * 0.6) + " " + (y + h) + "l1 -1 -.4 -.8",
            "#95856e",
            0.2,
          );
        o(x + w * 0.4, y + 2.9, 1, 0.27, "#86735730");
      }
      x += w;
    }
  for (let i = 0; i < 3200; i++) {
    const x = r(1000),
      y = r(400);
    if (!onRoad(x, y) && onRoad(x + 6, y + 6))
      o(x, y, 0.4 + r(8) / 10, 0.54, "#9a863caa");
  }
  function fruit(x: number, y: number) {
    if (!arena) blocks.push([x, y - 7, 24, 19]);
    at(x, y, () => {
      shadow(0, 0, 24, 6);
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
        o(u, v, w, w * 0.86, "#224f34", true);
        o(
          u - 0.35,
          v - 1,
          w - 0.45,
          w * 0.8,
          g(u - 4, v - 6, 6, 13, "#b5e536", "#66b827", "#27833c", "#1e663b"),
        );
        for (let j = 0; j < 29; j++) {
          const t = j * 2.4,
            h = Math.sqrt(j / 30) * w * 0.81,
            a = u + Math.cos(t) * h,
            z = v + Math.sin(t) * h * 0.8;
          o(
            a,
            z,
            1.5,
            0.75,
            z < v && a < u + 4 ? "#d6ed48ab" : "#408b2899",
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
    blocks.push([x, y - 23, 72, 51]);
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
      b(-34, -55, 68, 4, straw ? "#ad6b2c" : "#40566b");
      l("M-33 -54h66", "#f9d9a7", 0.58);
    });
    for (const d of [-1, 1]) lamp(x + d * 38, y + 4);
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
    blocks.push([x, y - 3, 18, 10]);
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
  const rand = r;
  for (let x = 32; x < 1000; x += 40) {
    if (
      Math.abs(x - 195) < 40 ||
      Math.abs(x - 520) < 33 ||
      Math.abs(x - 850) < 32
    )
      continue;
    for (const y of [45, 103, 379]) fruit(x, y + rand(15));
    if (x > 360 || x < 60) {
      fruit(x, 204 + rand(10));
      fruit(x, 331 + rand(13));
      if (x % 80 === 32) {
        fence(x, 300, x > 700);
        decor(x, 173, rand(6));
      }
    }
  }
  for (const x of [112, 275, 445, 765]) house(x, 199);
  for (const x of [90, 344, 640, 920]) pond(x, 325);
  pond(369, 173);
  pond(610, 116);
  pond(885, 92);
  for (const [x, y] of [
    [52, 224],
    [161, 206],
    [233, 204],
    [317, 219],
    [144, 336],
    [260, 332],
    [310, 347],
    [125, 135],
    [268, 139],
    [399, 211],
  ])
    fruit(x, y);
  fence(109, 219);
  fence(293, 303, true);
  fence(130, 299);
  decor(87, 296, 0);
  decor(297, 232, 1);
  decor(210, 319, 2);
  decor(167, 329, 3);
  decor(280, 279, 4);
  decor(235, 221, 5);
  for (const x of [128, 268]) lamp(x, 293);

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
  scene.textures.addCanvas("town", canvas);
}
