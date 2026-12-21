import Phaser from "phaser";
export const density = 2;
export function brush(c: CanvasRenderingContext2D, width: number) {
  const ink = "#412d26";
  c.lineJoin = c.lineCap = "round";
  function fill(color: string | CanvasGradient, edge = true) {
    c.fillStyle = color;
    c.fill();
    if (edge) {
      c.lineWidth = width;
      c.strokeStyle = ink;
      c.stroke();
    }
  }
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string | CanvasGradient,
    edge = false,
    angle = 0,
  ) {
    c.beginPath();
    c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    fill(color, edge);
  }
  function grad(
    x: number,
    y: number,
    w: number,
    h: number,
    ...colors: string[]
  ) {
    const g = c.createLinearGradient(x, y, x + w, y + h);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function path(d: string, color: string | CanvasGradient, edge = true) {
    const p = new Path2D(d);
    c.fillStyle = color;
    c.fill(p);
    if (edge) {
      c.lineWidth = width;
      c.strokeStyle = ink;
      c.stroke(p);
    }
  }
  function line(d: string, color = ink, size = width) {
    c.strokeStyle = color;
    c.lineWidth = size;
    c.stroke(new Path2D(d));
  }
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string | CanvasGradient,
    r = 1,
    edge = true,
  ) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    fill(color, edge);
  }
  return { oval, box, path, grad, line };
}
const humans = ["tingxue", "lieyue", "cihang", "yingmei"];
const beasts = [
  "stone-spirit",
  "wind-rabbit",
  "fire-fox",
  "bubble-turtle",
  "thunder-cat",
  "bat",
  "blue-dragon",
  "pink-armor",
];
const props = [
  "thatched-house",
  "shop",
  "fruit-tree",
  "pine-tree",
  "stone-lion",
  "waterwheel",
  "fence",
  "stone-lantern",
  "stall",
  "bridge",
  "rocks",
  "mushroom-house",
  "signpost",
  "chest",
  "flowers",
  "pond",
] as const;
export type Prop = (typeof props)[number];
export function loadArt(scene: Phaser.Scene) {
  function group(folder: string, keys: readonly string[], poses: string[]) {
    for (const name of keys)
      for (const pose of poses) {
        const key = name + pose;
        if (!scene.textures.exists(key))
          scene.load.image(key, "/assets/" + folder + "/" + key + ".png");
      }
  }
  group("characters", humans, ["-front", "-back", "-side", "-walk"]);
  group("monsters", beasts, ["-idle", "-walk"]);
  group("props", props, [""]);
}
export function portrait(scene: Phaser.Scene, id: number) {
  const key = humans[id] + "-portrait";
  if (!scene.textures.exists(key)) {
    const img = scene.textures
      .get(humans[id] + "-front")
      .getSourceImage() as HTMLImageElement;
    const texture = scene.textures.createCanvas(key, 168, 168)!,
      ctx = texture.context;
    const size = img.height * 0.57;
    ctx.beginPath();
    ctx.arc(84, 84, 84, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, (img.width - size) / 2, 0, size, size, 0, 0, 168, 168);
    texture.refresh();
  }
  return scene.add.image(56, 60, key).setScale(0.5);
}
export function avatar(
  scene: Phaser.Scene,
  x: number,
  y: number,
  id: number,
  human = false,
) {
  const root = scene.add.container(x, y);
  const key = (human ? humans : beasts)[id];
  const idle = key + (human ? "-front" : "-idle");
  const sprite = scene.add.image(0, 0, idle).setOrigin(0.5, 1);
  const shade = scene.add.ellipse(
    0,
    0,
    human ? 42 : 73,
    human ? 11 : 16,
    0x263020,
    0.35,
  );
  root.add([shade, sprite]);
  // All v2 frames share a 400px square with the same foot anchor.
  const size = human ? 82 : 104;
  sprite.setDisplaySize(size, size);
  let walkingSince: number | undefined;
  return Object.assign(root, {
    pose(dir: string, walk: boolean) {
      if (!walk) walkingSince = undefined;
      else walkingSince ??= scene.time.now;
      const step =
        walkingSince === undefined
          ? 0
          : ((scene.time.now - walkingSince) * stepsPerSecond) / 1000;
      const stride = Math.floor(step) % 2 === 1;
      const side = dir === "right" || dir === "left";
      const frame = human
        ? side
          ? stride
            ? "-walk"
            : "-side"
          : dir === "up"
            ? "-back"
            : "-front"
        : stride
          ? "-walk"
          : "-idle";
      if (sprite.texture.key !== key + frame) sprite.setTexture(key + frame);
      sprite.setFlipX(dir === "left");
      // Feet meet the ground at each frame change. Lift peaks halfway between changes.
      const sway = Math.sin(Math.PI * step);
      const lift = 2.6 * sway * sway;
      sprite.y = -lift;
      sprite.angle = 2 * sway;
      shade.setScale(1 - lift * 0.04);
      shade.alpha = 0.35 - lift * 0.02;
    },
  });
}
export const stepsPerSecond = 4.5;
