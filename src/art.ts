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
  let direction = human ? "down" : "left",
    moving = false,
    progress = 0;
  const offset = x + y + id * 439;
  function draw(now: number) {
    const wave = Math.sin((now + offset) / 320);
    const side = direction === "right" || direction === "left";
    const step = moving ? Math.sin(progress) : 0;
    const stride = moving && Math.cos(progress) < 0;
    const frame = human
      ? side
        ? stride
          ? "-walk"
          : "-side"
        : direction === "up"
          ? "-back"
          : "-front"
      : stride
        ? "-walk"
        : "-idle";
    if (sprite.texture.key !== key + frame) sprite.setTexture(key + frame);
    sprite.setFlipX(direction === "left");
    const flying = !human && id === 5;
    const lift = flying ? 10 + wave * 5 : Math.abs(step) * (human ? 4 : 6);
    const height = human ? 76 : 94;
    const breath = moving ? 0 : wave * (human ? 1.2 : 2.6);
    const scale = Math.min(
      height / sprite.height,
      (human ? 87 : 138) / sprite.width,
    );
    sprite.setScale(scale, scale * (1 + breath / height));
    sprite.y = -lift;
    sprite.x = human && !side ? step * 2 : 0;
    sprite.rotation = step * (human ? 0.055 : 0.028);
    shade.setScale(1 - lift * 0.012 + breath * 0.017);
    shade.alpha = 0.34 - lift * 0.009 + breath * 0.012;
  }
  draw(scene.time.now);
  const idleDraw = (time: number) => {
    if (!moving) draw(time);
  };
  scene.events.on("update", idleDraw);
  root.once("destroy", () => scene.events.off("update", idleDraw));
  return Object.assign(root, {
    pose(dir: string, walk: boolean, phase: number) {
      direction = dir;
      moving = walk;
      progress = phase;
      draw(scene.time.now);
    },
  });
}
