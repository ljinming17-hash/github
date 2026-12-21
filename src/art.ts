import Phaser from "phaser";
import schools from "./data/schools.json";
import { animal } from "./animals";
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
  function shadow(x: number, y: number, w: number, h: number) {
    c.save();
    c.translate(x + w * 0.22, y + h * 0.24);
    c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "#17261fc4");
    g.addColorStop(0.69, "#14362f65");
    g.addColorStop(1, "#26442300");
    oval(0, 0, 1, 1, g);
    c.restore();
  }
  return { oval, box, path, grad, shadow, line, ink };
}

function human(
  c: CanvasRenderingContext2D,
  id: number,
  color: string,
  dir: string,
  stride: number,
  blink: boolean,
  breath: number,
) {
  const { oval: o, path: p, grad: g, line: l, ink, shadow } = brush(c, 1.45);
  const player = schools[id]?.color === color;
  const kind = player ? id : 4;
  const war = kind === 1,
    monk = kind === 2,
    veil = kind === 3,
    snow = kind === 0;
  const skin = ["#ffe4c6", "#d88a4e", "#ffd598", "#ffcfce", "#ffce91"][kind];
  const base = ["#365a94", "#922728", "#719892", "#633080", color][kind];
  const light = ["#eaf8fa", "#f35520", "#bfdbca", "#d989ef", "#ffe391"][kind];
  const hair = [
    "#253653",
    "#432720",
    "#da9960",
    "#632d82",
    ["#6d3426", "#24354b", "#4a3426", "#873044", "#462859"][id],
  ][kind];
  const shine = ["#6484ae", "#965433", "#fff4ad", "#c379db", "#b47654"][kind];
  const side = dir === "left" || dir === "right",
    back = dir === "up";
  const gold = "#efb94d";
  shadow(0, 0, 23, 6);
  if (dir === "left") c.scale(-1, 1);
  const step = Math.sin(stride);
  for (const d of [-1, 1]) {
    const x = d * (side ? 2 : war ? 8 : 6) + step * d * (side ? 10 : 2),
      y = -3 - Math.max(0, step * d) * 7;
    l("M" + d * 5 + " -16L" + x + " " + y, ink, 8);
    o(x + (side ? 2 : 0), y, 6, 3.8, "#47303a", true);
    l("M" + (x - 4) + " " + y + "h8", gold, 1.4);
  }
  c.translate(0, -Math.abs(step) * 2.8 + breath);
  if (snow || veil)
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      c.rotate(0.06 * step * d);
      p(
        "M8 -55Q27 -48 22 -25Q21 -13 29 -9Q6 -8 8 -35Z",
        g(9, -46, 15, 3, ink, hair, ink),
      );
      l("M18 -47Q23 -33 18 -24T23 -13", shine, 1);
      c.restore();
    }
  c.save();
  c.scale(war ? 1.28 : veil ? 0.83 : 1, 1);
  const robe = g(-13, -29, 20, 23, light, base, base, ink);
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    c.translate(-step * 4, 0);
    o(14, -15, 4.5, 4.7, skin, true);
    p("M7 -31Q19 -31 19 -18L11 -15L5 -22Z", robe);
    l("M11 -18l7 -3", light, 2);
    if (war) {
      o(13, -27, 7, 5, "#453339", true);
      l("M8 -29q4 -4 10 0", gold, 2);
    }
    c.restore();
  }
  p("M-9 -30L9 -30L11 -17L15 -8Q0 -3 -15 -8L-10 -19Z", robe);
  l("M-10 -25L7 -8 M9 -26L-6 -8", snow ? light : ink, 3);
  l("M-11 -16Q0 -12 11 -16", ink, 5);
  l("M-10 -17Q0 -13 10 -17", gold, 1.5);
  o(0, -14, 3, 3, light, true);
  if (monk && !back)
    for (let j = -4; j <= 4; j++)
      o(j * 2.8, -13 - j * j * 0.7, 2.5, 2.5, "#93461f", true);
  c.restore();
  c.translate(side ? 3 : 0, 0);
  if (!monk) {
    o(0, -47, war ? 24 : 22, 21, hair, true);
    if (snow || !player) {
      o(-3, -66, 10, 7, hair, true);
      l("M-14 -63h23", gold, 3);
    }
    if (veil)
      for (const d of [-1, 1]) o(d * 17, -57, 7, 12, hair, true, d * 0.5);
  }
  for (const d of [-1, 1]) o(d * 19, -38, 4, 6, skin, true);
  const face = g(-8, -54, 15, 32, skin, skin, war ? "#984321" : "#e7946b");
  if (monk) {
    o(0, -44, 21, 21, face, true);
    o(-7, -57, 6, 2, "#fff0c1", false, -0.35);
  } else if (war) p("M-20 -54L19 -54L20 -34L14 -25L-13 -25L-20 -33Z", face);
  else
    p(
      veil
        ? "M-18 -55L18 -56Q21 -32 0 -22Q-22 -32 -18 -55"
        : "M-18 -53L18 -54Q22 -30 0 -24Q-22 -30 -18 -53",
      face,
    );
  if (back) {
    if (!monk) {
      o(0, -45, 22, 21, hair, true);
      l("M-14 -53Q-4 -59 12 -54", shine, 2);
      if (war) l("M-22 -50h44", "#be3522", 6);
    }
    return;
  }
  c.translate(side ? 4 : 0, 0);
  if (war) {
    p(
      "M-22 -47L-25 -60L-17 -58L-15 -68L-7 -63L0 -71L6 -65L17 -68L16 -62L25 -61L20 -48Z",
      hair,
    );
    p("M-24 -57Q0 -61 22 -55L22 -48Q0 -53 -24 -49L-34 -40L-31 -50Z", "#ba3627");
    l("M-21 -55Q0 -59 20 -54", "#ff8040", 1.8);
    p(
      "M-20 -41L-13 -31L-6 -33L0 -30L8 -33L14 -31L20 -41L17 -28L7 -22L-8 -22L-17 -29Z",
      "#553323",
    );
    for (let j = -14; j <= 14; j += 3) l("M" + j + " -29l1 3", "#976047", 1);
    l("M-5 -29h10", ink, 2);
  } else if (!monk) {
    p(
      veil
        ? "M-20 -32Q-31 -59 -6 -65Q22 -73 23 -43L17 -50L14 -56Q6 -44 -9 -44L-2 -53Q-18 -46 -20 -32"
        : "M-20 -29Q-30 -64 -6 -65Q23 -71 21 -31L14 -45L12 -54L10 -46Q2 -50 -2 -57L-8 -46L-7 -54L-15 -43Z",
      g(-6, -66, 6, 24, shine, hair, hair),
    );
    for (let j = -14; j < 11; j += 6) l("M" + j + " -58l-3 5", shine, 1.4);
    o(-18, -48, 4, 4, gold, true);
    o(-18, -48, 2, 2, light);
    if (snow) l("M-22 -46Q-30 -36 -25 -20", light, 3);
    if (veil) {
      p("M-16 -37L0 -40L16 -37Q12 -26 0 -20Q-13 -26 -16 -37", "#361c50");
      l("M-13 -35L0 -31L13 -35", "#ae65bd", 1.5);
    }
  }
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    if (monk) {
      l("M5 -46Q9 -49 13 -46", "#835332", 1.5);
      l("M4 -38Q8 -43 12 -38", ink, 2);
    } else if (veil) {
      l("M4 -39L14 -44", "#ca3279", 4);
      l("M4 -39Q10 -39 15 -46", ink, 2);
      if (!blink) o(8, -40, 2, 2, "#fff1aa");
    } else {
      l(
        war ? "M3 -44L15 -48" : "M5 -44Q8 -47 12 -45",
        war ? ink : "#6d4545",
        war ? 4 : 1.3,
      );
      if (blink) l("M4 -38h8", ink, 1.8);
      else {
        o(8, -38, war ? 5 : 4, war ? 3 : 5, "#fff9da");
        o(8, -38, 3, war ? 3 : 5, ink);
        o(7, -40, 1.3, 1.4, "white");
        o(9, -36, 1.2, 1.2, shine);
      }
    }
    if (!war && !veil) o(12, -33, 3, 1.5, "#df8271aa");
    c.restore();
  }
  if (monk) {
    o(0, -49, 1.5, 2, "#a03e21");
    l("M-4 -31Q0 -26 4 -31", "#853c27", 1.6);
  } else if (!war && !veil) l("M-3 -31Q0 -28 3 -31", "#a44842", 1.5);
}
export function avatar(
  scene: Phaser.Scene,
  x: number,
  y: number,
  id: number,
  color?: string,
) {
  const a = scene.add.container(x, y);
  const sprite = scene.add.image(0, -48, "__WHITE").setDisplaySize(160, 128);
  a.add(sprite);
  let last = "",
    dir = "down",
    moving = false,
    phase = 0;
  function draw(now: number) {
    const clock = now + id * 389;
    const stride =
      moving && (color || (id !== 5 && id !== 6))
        ? Math.floor(phase * 2) % 12
        : 0;
    const breath = moving && color ? stride : Math.floor(clock / 140) % 12;
    const blink = clock % 3020 < 140;
    const frame =
      moving && !color && id !== 5 && id !== 6
        ? Math.floor(breath / 3) * 3
        : breath;
    const key = ["wash", id, color, dir, stride, frame, blink].join(":");
    if (key === last) return;
    last = key;
    if (!scene.textures.exists(key)) {
      const tex = scene.textures.createCanvas(key, 120, 96)!,
        c = tex.context;
      c.scale(0.75, 0.75);
      c.translate(80, 112);
      if (color)
        human(
          c,
          id,
          color,
          dir,
          (stride * Math.PI) / 6,
          blink,
          Math.sin((breath * Math.PI) / 6),
        );
      else
        animal(
          c,
          id,
          dir,
          (stride * Math.PI) / 6,
          blink,
          (frame * Math.PI) / 6,
        );
      tex.refresh();
    }
    sprite.setTexture(key).setDisplaySize(160, 128);
  }
  draw(0);
  const tick = (now: number) => draw(now);
  scene.events.on("update", tick);
  a.once("destroy", () => scene.events.off("update", tick));
  return Object.assign(a, {
    pose(direction: string, walk: boolean, progress: number) {
      dir = direction;
      moving = walk;
      phase = progress;
    },
  });
}
