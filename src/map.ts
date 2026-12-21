import Phaser from "phaser";
import { brush, type Prop } from "./art";
import npcs from "./data/npcs.json";
import { routes } from "./patrols";
export const W = 4000,
  H = 1600;

type Site = { key: Prop; x: number; y: number; w: number; h: number };
function layout(scene: Phaser.Scene, arena: boolean) {
  const sites: Site[] = [];
  const space = [
    ...npcs.map((n) => ({ x: n.x, y: n.y, w: 100, h: 96 })),
    ...routes.map(([, x, y]) => ({ x, y: y + 17, w: 218, h: 158 })),
  ];
  function put(key: Prop, x: number, y: number, w: number) {
    const img = scene.textures.get(key).getSourceImage() as HTMLImageElement;
    const h = Math.round((w * img.height) / img.width);
    const overlaps = (a: { x: number; y: number; w: number; h: number }) =>
      Math.abs(x - a.x) < (w + a.w) / 2 + 5 &&
      y + 5 > a.y - a.h &&
      a.y + 5 > y - h;
    if (sites.some(overlaps) || (!arena && space.some(overlaps))) return;
    sites.push({ key, x, y, w, h });
  }
  if (arena) {
    put("pond", 630, 183, 287);
    put("waterwheel", 390, 141, 172);
    for (const x of [65, 230, 893, 1075, 1255])
      put(x === 230 ? "pine-tree" : "fruit-tree", x, 154, 159);
    for (const x of [15, 1260]) {
      put("pine-tree", x, 373, 144);
      put("fruit-tree", x, 572, 185);
    }
    for (const x of [134, 410, 733, 1135]) put("flowers", x, 573, 72);
    return sites;
  }
  // Keep the main east-west route open, with occupied sites on either side.
  put("thatched-house", 368, 863, 285);
  put("shop", 1103, 860, 282);
  put("stone-lion", 672, 751, 161);
  put("stall", 1336, 954, 156);
  put("fruit-tree", 894, 908, 122);
  put("fence", 241, 993, 141);
  put("stone-lantern", 628, 994, 63);
  put("signpost", 977, 958, 54);
  put("chest", 1147, 963, 67);
  put("pond", 372, 1377, 294);
  put("waterwheel", 139, 1340, 156);
  put("mushroom-house", 1232, 1346, 226);
  put("fruit-tree", 679, 1348, 192);
  put("pine-tree", 1010, 1345, 159);
  put("stone-lantern", 552, 1202, 47);
  put("bridge", 487, 501, 229);
  put("shop", 853, 435, 261);
  put("pond", 1217, 497, 308);
  put("thatched-house", 1669, 797, 286);
  put("mushroom-house", 2277, 784, 249);
  put("stone-lion", 2600, 778, 203);
  put("pond", 3058, 808, 298);
  put("waterwheel", 2820, 782, 155);
  put("stone-lion", 3720, 902, 264);
  put("pond", 1660, 1397, 288);
  put("mushroom-house", 2448, 1370, 258);
  put("bridge", 2756, 1353, 209);
  put("pond", 3700, 1392, 308);
  put("waterwheel", 3936, 1372, 142);
  for (const x of [1480, 2178, 2725, 3490, 3940])
    put("fruit-tree", x, 941, 157);
  for (const x of [1427, 1896, 3030, 3440]) put("fruit-tree", x, 1319, 181);
  for (const x of [1540, 1880, 2280, 2545, 3020, 3190, 3600])
    put("fence", x, 1206, 116);
  put("pine-tree", 2023, 847, 126);
  put("pine-tree", 2282, 1289, 135);
  put("pine-tree", 3200, 1360, 152);
  let seed = 79;
  const r = (n: number) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  const trees: Prop[] = ["fruit-tree", "pine-tree", "fruit-tree", "rocks"];
  for (const y of [875, 1480, 563, 287, 1590]) {
    for (let x = 57; x < W; x += 157 + r(69)) {
      if ([780, 2080, 3400].some((mid) => Math.abs(mid - x) < 86)) continue;
      put(trees[r(4)], x, y - r(53), 132 + r(93));
    }
  }
  for (const y of [965, 1282, 514, 690, 1510, 330]) {
    for (let x = 81; x < W; x += 116 + r(106)) {
      if ([780, 2080, 3400].some((mid) => Math.abs(mid - x) < 96)) continue;
      const decor: Prop[] = [
        "fence",
        "rocks",
        "stone-lantern",
        "signpost",
        "fruit-tree",
      ];
      const k = r(5);
      put(decor[k], x, y - r(40), [131, 100, 60, 55, 132][k]);
    }
  }
  for (let i = 0; i < 500; i++) {
    const x = r(W),
      y = r(H);
    if (
      (y > 952 && y < 1152) ||
      [780, 2080, 3400].some((mid) => Math.abs(x - mid) < 74)
    )
      continue;
    if (i % 4 === 0) put("rocks", x, y, 57 + r(55));
    else put("flowers", x, y, 36 + r(41));
  }
  return sites;
}
function render(scene: Phaser.Scene, arena: boolean) {
  const key = arena ? "arena" : "town";
  if (!scene.textures.exists(key)) ground(scene, arena);
  scene.add
    .image(0, 0, key)
    .setOrigin(0)
    .setScale(4 / 3)
    .setDepth(-3000);
  const sites = layout(scene, arena);
  const walls = scene.physics.add.staticGroup();
  const preview =
    !arena && !scene.textures.exists("overview")
      ? scene.textures.createCanvas("overview", 768, 312)
      : null;
  const ctx = preview?.context;
  if (ctx) {
    ctx.scale(768 / W, 312 / H);
    ctx.drawImage(
      scene.textures.get(key).getSourceImage() as HTMLCanvasElement,
      0,
      0,
      W,
      H,
    );
  }
  for (const { key, x, y, w, h } of sites) {
    const depth = arena || scene.scene.key === "Start" ? y - 2100 : y;
    const tree = key.endsWith("tree");
    const pond = key === "pond";
    const low = key === "flowers" || key === "bridge";
    const foot = tree ? 0.32 : pond ? 0.78 : 0.72;
    const base = pond
      ? h * 0.62
      : key === "fence"
        ? h * 0.55
        : Math.max(12, h * 0.21);
    const image = scene.add
      .image(x, y, key)
      .setOrigin(0.5, 1)
      .setDisplaySize(w, h)
      .setDepth(depth);
    ctx?.drawImage(
      image.texture.getSourceImage() as HTMLImageElement,
      x - w / 2,
      y - h,
      w,
      h,
    );
    if (!arena && !low)
      walls.add(scene.add.zone(x, y - base / 2, foot * w, base));
    if (!pond && !low) {
      for (const spread of [0.56, 0.8, 1])
        scene.add
          .ellipse(
            x + 7,
            y - base * 0.23,
            w * spread,
            Math.min(60, h * 0.28) * spread,
            0x273a14,
            0.15,
          )
          .setDepth(-2600);
    }
    if (pond)
      for (let i = 0; i < 6; i++) {
        const glint = scene.add
          .ellipse(
            x + w * 0.22 * Math.sin(i * 4),
            y - h * (0.22 + 0.08 * Math.cos(i)),
            12,
            2,
            0xfffee7,
          )
          .setDepth(depth + 0.1);
        scene.tweens.add({
          targets: glint,
          alpha: 0,
          scaleX: 0.25,
          x: "+=10",
          duration: 700 + 93 * i,
          yoyo: true,
          repeat: -1,
        });
      }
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
  preview?.refresh();
  return walls;
}
export function town(scene: Phaser.Scene) {
  return render(scene, false);
}
export function battlefield(scene: Phaser.Scene) {
  render(scene, true);
}
function ground(scene: Phaser.Scene, arena: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = arena ? 960 : W * 0.75;
  canvas.height = arena ? 540 : H * 0.75;
  const c = canvas.getContext("2d")!;
  c.scale(3, 3);
  const { oval: o, line: l } = brush(c, 0.49);
  let seed = 31;
  const r = (n: number) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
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
  wash();
  scene.textures.addCanvas("town", canvas);
}
