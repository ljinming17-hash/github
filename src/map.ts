import Phaser from "phaser";
import { brush, type Prop } from "./art";
import npcs from "./data/npcs.json";
import { routes } from "./patrols";
export const W = 4000,
  H = 1600;

// Road coordinates and plot footprints use the same world units.
const mainX = 740,
  crossY = 954,
  avenue = 176,
  squareW = 436,
  squareH = 316;
const trail =
  "M1450 954 C1680 954 1740 1040 1930 993 S2170 867 2360 963 S2610 1080 2790 958 S3110 996 3320 990 S3570 876 4020 965";
const bridgeHeight = 118;
function crossing(y: number) {
  return y - 82;
}
type Site = {
  key: Prop;
  x: number;
  y: number;
  w: number;
  h: number;
  flip: boolean;
};
function layout(scene: Phaser.Scene, arena: boolean) {
  const sites: Site[] = [];
  const space = [
    ...npcs.map((n) => ({ x: n.x, y: n.y, w: 100, h: 84 })),
    ...routes.map(([, x, y]) => ({ x, y: y + 12, w: 230, h: 142 })),
  ];
  function put(key: Prop, x: number, y: number, w: number, flip = false) {
    const img = scene.textures.get(key).getSourceImage() as HTMLImageElement;
    const h = Math.round((w * img.height) / img.width);
    const overlaps = (a: { x: number; y: number; w: number; h: number }) =>
      Math.abs(x - a.x) < (w + a.w) / 2 + 4 &&
      y + 4 > a.y - a.h &&
      a.y + 4 > y - h;
    if (sites.some(overlaps) || (!arena && space.some(overlaps))) return;
    sites.push({ key, x, y, w, h, flip });
    if (key === "pond" && !arena)
      sites.push({
        key: "bridge",
        x,
        y: crossing(y) + bridgeHeight / 2,
        w: w - 4,
        h: bridgeHeight,
        flip: false,
      });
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
  // Chang'an: mirrored shop fronts flank the avenue. Keep the transverse lanes open.
  put("thatched-house", 229, 1322, 192, true);
  put("pond", 1224, 1396, 264);
  put("stone-lion", mainX, crossY, 120);
  put("signpost", 843, 961, 52);
  put("fruit-tree", 1240, 1144, 92);
  put("fruit-tree", 211, 1118, 70);
  put("flowers", 286, 1087, 41);
  for (const d of [-1, 1]) {
    const west = d === -1;
    const side = (offset: number) => mainX + d * offset;
    const shop = side(248);
    put(west ? "stall" : "shop", shop, 251, west ? 148 : 200, west);
    put(west ? "shop" : "stall", shop, 493, west ? 196 : 153, west);
    put(west ? "stall" : "shop", shop, 750, west ? 176 : 212, west);
    put(west ? "shop" : "stall", shop, 1364, west ? 202 : 168, west);
    for (const y of [223, 458, 705, 1312, 1500]) {
      put("stone-lantern", side(115), y, 43);
      put("flowers", side(115), y + 53, 38);
    }
    put("thatched-house", side(525), 829, 214, west);
    put("fence", side(370), 840, 85, west);
    put("stone-lantern", side(306), 845, 35);
    put("flowers", side(115), 1190, 51);
    put("fruit-tree", side(292), 1151, 97);
    put("pine-tree", side(384), 1119, 74);
    for (const y of [160, 350, 543]) {
      put("fruit-tree", side(423), y, 113);
      put("pine-tree", side(595), y, 121);
      put("flowers", side(506), y, 42);
    }
    for (const y of [1195, 1396, 1578]) put("pine-tree", side(668), y, 94);
    put("pine-tree", side(242), 1542, 142);
    put("flowers", side(366), 1538, 72);
  }
  put("fence", 312, 1444, 124, true);
  put("chest", 182, 1424, 66);
  put("fence", 1244, 1534, 117);
  put("flowers", 1096, 1449, 43);
  put("flowers", 1343, 1480, 60);
  // Village gate, inn, cottages and mill. Keep patrol clearings off the trail.
  put("stone-lion", 1486, 859, 111);
  put("stone-lantern", 1542, 731, 47);
  put("flowers", 1473, 706, 45);
  put("thatched-house", 1840, 651, 230, true);
  put("mushroom-house", 2110, 670, 226);
  put("fence", 1897, 721, 76);
  put("signpost", 2052, 799, 56);
  put("fence", 2180, 792, 109);
  put("waterwheel", 1535, 1280, 149);
  put("pond", 1764, 1420, 298);
  put("flowers", 1954, 1380, 70);
  put("fence", 2150, 1376, 110);
  put("mushroom-house", 2596, 1415, 191);
  put("signpost", 2456, 1242, 46);
  put("stone-lion", 2800, 804, 172);
  put("thatched-house", 3119, 657, 181);
  put("pond", 3700, 745, 274);
  put("waterwheel", 3484, 701, 143);
  function grove(x: number, y: number, mirror = 1) {
    put("fruit-tree", x, y, 155);
    put("pine-tree", x + mirror * 159, y - 64, 135, mirror < 0);
    put("fruit-tree", x + mirror * 20, y - 184, 115);
    put("rocks", x - mirror * 124, y - 139, 79);
    put("flowers", x + mirror * 151, y + 13, 73);
    put("flowers", x - mirror * 110, y - 48, 46);
  }
  for (const [x, y, d] of [
    [1580, 380, 1],
    [1925, 262, -1],
    [2380, 399, -1],
    [2575, 721, 1],
    [1580, 663, 1],
    [2130, 1580, -1],
    [2780, 602, 1],
    [3140, 446, -1],
    [3670, 472, 1],
    [3915, 793, -1],
    [3046, 1435, -1],
    [3532, 1515, 1],
    [3916, 1487, -1],
    [3490, 845, -1],
  ])
    grove(x, y, d);
  for (const [x, y] of [
    [1528, 1119],
    [2244, 800],
    [2310, 1167],
    [2660, 878],
    [2775, 1340],
    [3130, 1202],
    [3460, 1123],
    [3890, 1120],
  ]) {
    put("rocks", x, y, 94);
    put("flowers", x + 81, y, 58);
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
  for (const { key, x, y, w, h, flip } of sites) {
    const depth =
      key === "pond"
        ? -2500
        : key === "bridge"
          ? -2400
          : arena || scene.scene.key === "Start"
            ? y - 2100
            : y;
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
      .setFlipX(flip)
      .setDisplaySize(w, h)
      .setDepth(depth);
    if (ctx) {
      ctx.save();
      ctx.translate(x, y);
      if (flip) ctx.scale(-1, 1);
      ctx.drawImage(
        image.texture.getSourceImage() as HTMLImageElement,
        -w / 2,
        -h,
        w,
        h,
      );
      ctx.restore();
    }
    if (!arena && !low) {
      if (pond) {
        // Split the banks into strips following the diagonal deck. Its entire span is walkable.
        const strip = (w * 0.82) / 14;
        for (let i = 0; i < 14; i++) {
          const offset = (i - 6.5) * strip;
          const mid = crossing(y) - offset * 0.22;
          const top = y - h * 0.78,
            bottom = y - 6;
          for (const [a, b] of [
            [top, mid - 48],
            [mid + 48, bottom],
          ]) {
            if (b > a)
              walls.add(scene.add.zone(x + offset, (a + b) / 2, strip, b - a));
          }
        }
      } else walls.add(scene.add.zone(x, y - base / 2, foot * w, base));
    }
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
  // In world space, join the dirt track to the east end of the paved street.
  c.setTransform(0.75, 0, 0, 0.75, 0, 0);
  const track = new Path2D(trail);
  for (let j = 0; j <= 10; j++) {
    c.strokeStyle = j === 10 ? "#b7a784" : "rgba(180,151,91,.16)";
    c.lineWidth = 184 - 5 * j;
    c.stroke(track);
  }
  c.lineWidth = 146;
  for (let i = 0; i < 19500; i++) {
    const x = 1400 + r(2600),
      y = 780 + r(380);
    if (c.isPointInStroke(track, x * 0.75, y * 0.75)) {
      o(
        x,
        y,
        2 + r(9),
        1 + r(4),
        ["#655d4638", "#e9ce9566", "#ccc09899"][i % 3],
        false,
        Math.sin(i) * 0.2,
      );
      if (i % 9 === 0) {
        o(x, y, 5, 3, "#81715f");
        o(x, y - 2, 4, 2, "#c9b999");
      }
    }
  }
  const plaza = new Path2D();
  // Same winding keeps intersections filled when clipping the paving.
  plaza.rect(mainX - avenue / 2, 0, avenue, H);
  plaza.rect(0, crossY - avenue / 2, 1450, avenue);
  plaza.roundRect(
    mainX - squareW / 2,
    crossY - squareH / 2,
    squareW,
    squareH,
    50,
  );
  c.save();
  c.strokeStyle = "#81765388";
  c.lineWidth = 18;
  c.stroke(plaza);
  c.fillStyle = "#887c6a";
  c.fill(plaza);
  c.clip(plaza);
  for (let y = -10; y < H; y += 32) {
    for (let x = -((y + 10) % 64); x < 1450; x += 64) {
      c.fillStyle = ["#bfb797", "#c8c1a6", "#c2bba3", "#bdb69e"][r(4)];
      c.fillRect(x, y, 62.8, 30.8);
      c.fillStyle = "#fffbe659";
      c.fillRect(x + 1, y + 1, 60, 2);
      for (let j = 0; j < 6; j++)
        o(x + r(60), y + r(30), r(9), r(3), "#8b775f19");
    }
  }
  for (const radius of [142, 131, 85]) {
    c.beginPath();
    c.ellipse(mainX, crossY, radius, radius * 0.74, 0, 0, Math.PI * 2);
    c.lineWidth = radius === 131 ? 7 : 3;
    c.strokeStyle = radius === 131 ? "#e9d7a4" : "#887855";
    c.stroke();
  }
  c.restore();
  wash();
  scene.textures.addCanvas("town", canvas);
}
