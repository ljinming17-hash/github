import schools from "./data/schools.json";
import Phaser from "phaser";
export const density = 2;
export const ink = "#271933";
export function pixels(c: CanvasRenderingContext2D) {
  function rect(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function oval(x: number, y: number, w: number, h: number, color: string) {
    for (let j = -h; j <= h; j++) {
      const a = Math.floor((w + 0.35) * Math.sqrt(1 - (j / (h + 0.36)) ** 2));
      rect(x - a, y + j, 2 * a + 1, 1, color);
    }
  }
  function line(
    x: number,
    y: number,
    u: number,
    v: number,
    col: string,
    size = 1,
  ) {
    const n = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y))),
    );
    for (let i = 0; i <= n; i++)
      rect(x + ((u - x) * i) / n, y + ((v - y) * i) / n, size, size, col);
  }
  function ball(
    x: number,
    y: number,
    w: number,
    h: number,
    dark: string,
    mid: string,
    light: string,
  ) {
    oval(x, y, w, h, ink);
    oval(x, y, w - 1, h - 1, dark);
    oval(x - 1, y - 1, w - 2, h - 2, mid);
    if (w >= 4 && h >= 4)
      oval(
        x - w * 0.3,
        y - h * 0.45,
        Math.floor(w / 3),
        Math.floor(h / 5),
        light,
      );
  }
  return { rect, oval, line, ball };
}
const gold = "#ffc642",
  white = "#ffface",
  red = "#e74824";
function creature(c: CanvasRenderingContext2D, id: number) {
  const { rect: r, oval: o, line: l, ball: b } = pixels(c);
  const eye = (x: number, y: number) => {
    r(x, y, 3, 4, ink);
    r(x, y, 1, 1, "#fff");
  };
  const feet = (color: string) => {
    for (const x of [9, 14, 23, 28]) {
      r(x - 2, 29, 5, 8, ink);
      r(x - 1, 30, 3, 6, color);
      r(x - 3, 35, 5, 2, ink);
      r(x - 2, 35, 3, 1, white);
    }
  };
  switch (id) {
    case 0:
      for (const x of [6, 34]) b(x, 29, 4, 5, "#44415e", "#808199", "#cbc6ce");
      b(20, 24, 14, 13, "#464060", "#8786a3", "#c0bac4");
      for (const [x, y, w] of [
        [10, 17, 6],
        [17, 13, 7],
        [26, 15, 6],
        [30, 19, 4],
      ]) {
        o(x, y, w, 3, "#174737");
        o(x, y - 2, w - 1, 3, "#57932a");
        r(x - 2, y - 4, 4, 2, "#bcdf32");
      }
      l(21, 16, 19, 20, ink);
      l(19, 20, 23, 23, ink);
      l(23, 23, 21, 26, ink);
      for (const x of [11, 23]) {
        r(x, 24, 7, 5, ink);
        r(x + 1, 25, 5, 2, "#63ffff");
      }
      l(16, 31, 13, 34, ink);
      r(20, 6, 1, 6, "#173c2a");
      o(17, 6, 3, 2, "#6fcd23");
      o(23, 4, 3, 2, "#9cec22");
      break;
    case 1:
      b(34, 24, 4, 4, "#ba8097", "#fff", "#fff");
      b(23, 27, 11, 8, "#ad7791", "#fff0dd", "#fff");
      for (const x of [11, 17, 26])
        b(x, 34, 5, 3, "#b5788a", "#fff4dc", "#fff");
      b(26, 28, 6, 6, "#c58ba0", "#fff4dc", "#fff");
      b(22, 35, 7, 2, "#ba8194", white, white);
      for (const x of [9, 18]) {
        b(x, 11, 4, 10, "#c88891", "#fffaf0", "#fff");
        o(x, 10, 1, 7, "#ff879f");
      }
      b(13, 23, 10, 8, "#ce889c", "#fff3dd", "#fff");
      eye(8, 21);
      eye(17, 21);
      r(11, 26, 3, 2, "#e5677d");
      r(5, 25, 3, 1, "#ff97a9");
      break;
    case 2:
      feet("#a4351c");
      b(29, 22, 7, 10, "#b22b11", "#ff6921", "#ffca12");
      for (let i = 0; i < 17; i++) {
        const x = 31 + Math.round(3 * Math.sin(i * 0.32));
        r(x - i * 0.32, i + 4, 1 + i * 0.55, 1, "#d93412");
        if (i > 4) r(x - i * 0.23, i + 4, i * 0.38, 1, "#ffdc29");
      }
      l(26, 26, 35, 12, "#fff489", 2);
      b(18, 27, 11, 6, "#aa3517", "#f97a19", gold);
      for (const x of [4, 18])
        for (let i = 0; i < 10; i++) {
          r(x - i * 0.33, 8 + i, 2 + i * 0.8, 1, ink);
          if (i > 2) r(x + 1, 8 + i, i * 0.44, 1, "#ed7222");
        }
      b(13, 21, 11, 8, "#b84216", "#ff8125", gold);
      o(11, 25, 8, 3, white);
      l(4, 19, 9, 22, ink, 2);
      l(19, 19, 15, 22, ink, 2);
      r(9, 24, 4, 2, ink);
      break;
    case 3:
      feet("#6cd984");
      b(23, 23, 13, 11, "#145351", "#248987", "#76edc4");
      for (const x of [16, 24, 32])
        b(x, 22, 4, 5, "#134f54", "#119995", "#9bec86");
      b(23, 30, 14, 3, "#b17129", "#ffe477", white);
      b(8, 26, 7, 6, "#2a8875", "#71e19d", "#baff9c");
      eye(5, 23);
      for (const [x, y, w] of [
        [5, 15, 3],
        [13, 8, 4],
        [32, 8, 2],
      ]) {
        o(x, y, w, w, "#17639e");
        o(x, y, w - 1, w - 1, "#70efff");
        r(x - 1, y - 2, 2, 2, "white");
      }
      break;
    case 4:
      feet("#ffa721");
      for (const [a, d] of [
        [ink, 5],
        [gold, 3],
      ] as const) {
        l(26, 24, 34, 19, a, d);
        l(34, 19, 31, 11, a, d);
        l(31, 11, 35, 5, a, d);
      }
      b(21, 27, 11, 7, "#9a491b", "#ffb916", "#ffec65");
      for (const x of [4, 18])
        for (let i = 0; i < 9; i++) r(x - i * 0.4, 8 + i, 2 + i * 0.7, 1, ink);
      b(13, 21, 10, 9, "#b65b22", "#ffcb20", white);
      for (const x of [8, 17]) {
        o(x, 21, 3, 3, ink);
        r(x - 1, 19, 2, 4, "#43fffd");
      }
      for (const x of [13, 27]) {
        l(x, x === 13 ? 12 : 21, x - 3, x === 13 ? 16 : 26, ink, 2);
        l(x + 1, x === 13 ? 15 : 25, x - 2, x === 13 ? 18 : 31, ink, 2);
      }
      r(11, 25, 3, 2, "#673136");
      break;
    default:
      for (const d of [-1, 1]) {
        for (let i = 0; i < 16; i++) {
          const h =
              22 -
              Math.floor(i * 0.65) -
              Math.round(3 * Math.abs(Math.sin(i * 0.52))),
            x = 20 + d * (4 + i),
            y = 8 + Math.floor((15 - i) * 0.45);
          r(x, y, 1, h, ink);
          r(x, y + 2, 1, h - 4, i % 6 ? "#6a248d" : "#321753");
          r(x, y + 1, 1, 1, "#e48aff");
        }
        l(20 + d * 6, 19, 20 + d * 10, 11, ink, 3);
      }
      for (const d of [-1, 1]) {
        l(20 + d * 6, 18, 20 + d * 8, 10, ink, 3);
        l(20 + d * 6, 18, 20 + d * 8, 11, gold);
      }
      b(20, 23, 10, 9, "#3b154f", "#762c96", "#d36da2");
      for (const x of [13, 23]) {
        r(x, 22, 5, 4, ink);
        r(x + 1, 23, 3, 2, "#ff431c");
        r(x + 2, 23, 1, 1, gold);
        r(x + 1, 28, 2, 3, white);
      }
  }
}
function disciple(
  c: CanvasRenderingContext2D,
  id: number,
  dir: string,
  step: number,
) {
  const { rect: r, oval: o, line: l, ball: b } = pixels(c);
  const snow = id === 0,
    war = id === 1,
    monk = id === 2,
    veil = id === 3;
  const skin = ["#ffe2c7", "#da8645", "#ffca8c", "#f5c4cd"][id];
  const shade = ["#eeac90", "#984328", "#dd8c57", "#c785a5"][id];
  const robe = ["#438de5", "#bd221d", "#719e9c", "#532781"][id];
  const trim = ["#efffff", "#ff5720", "#c1ded0", "#eb88ff"][id];
  const hair = ["#213565", "#401e25", "#f7b66b", "#592489"][id];
  const glint = ["#5499d9", "#904134", "#ffeaa2", "#c158ec"][id];
  const side = dir === "left" || dir === "right",
    back = dir === "up";
  const w = [6, 10, 8, 5][id];
  c.translate(20, step ? -1 : 0);
  if (dir === "left") c.scale(-1, 1);
  for (const d of [-1, 1]) {
    if (snow || veil) {
      const a = d * (veil ? 11 : 9);
      o(a, 20, 5, 12, ink);
      o(a, 19, 4, 11, hair);
      l(a - 1, 14, a + 1, 26, glint);
      if (veil) {
        l(a, 19, d * 16, 30, ink, 2);
        l(a, 19, d * 16, 29, hair);
      }
    }
    const y = 34 + d * step * 2;
    r(d * (w - 2) - 2, 30, 5, y - 26, ink);
    r(d * (w - 2) - 2, y, 4, 2, robe);
    r(d * (w - 2) - 2, y, 3, 1, trim);
  }
  r(-w - 1, 21, w * 2 + 3, 14, ink);
  r(-w, 22, w * 2 + 1, 12, robe);
  for (const d of [-1, 1]) {
    const a = d * (w + 2);
    b(a, 27, war ? 5 : 3, war ? 6 : 5, ink, robe, trim);
    r(a - 1, 30, 3, 2, skin);
    if (war) {
      b(a, 24, 5, 4, "#36182a", "#61333a", gold);
      r(a - 2, 25, 5, 1, red);
    } else r(a - 2, 28, 4, 2, trim);
  }
  l(-w, 23, 3, 32, trim, 2);
  l(w - 1, 24, -3, 33, monk ? "#486877" : ink, 2);
  r(-w, 29, 2 * w + 1, 3, ink);
  r(-w, 30, 2 * w + 1, 1, war ? red : trim);
  r(-1, 29, 3, 3, gold);
  if (monk && !back)
    for (const d of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const x = d * (7 - j * 2),
          y = 24 + j * 2;
        o(x, y, 2, 2, "#4d2318");
        r(x - 1, y - 1, 2, 2, "#cf762b");
      }
  if (war) {
    for (let i = -11; i <= 10; i += 3)
      l(i, 9, i + 2, 3 + (Math.abs(i) % 4), ink, 3);
    r(-13, 8, 27, 14, ink);
    r(-11, 6, 23, 6, hair);
    for (let x = -10; x < 10; x += 4) r(x, 6, 2, 3, glint);
    l(-10, 10, -17, 17, "#9c151d", 3);
    l(-12, 11, -18, 11, red, 2);
    r(-13, 9, 27, 5, "#9b171c");
    r(-12, 9, 25, 2, "#ff4921");
    r(-2, 10, 5, 3, gold);
  } else if (monk) {
    b(0, 14, 12, 11, shade, skin, "#fff0b2");
    r(-7, 7, 4, 2, white);
    r(-8, 9, 2, 1, white);
  } else {
    if (snow) {
      b(0, 5, 5, 5, ink, hair, glint);
      r(-6, 5, 13, 2, trim);
    } else
      for (const d of [-1, 1])
        for (let j = 0; j < 9; j++) {
          r(10 * d - j, 2 + j, j * 2 + 1, 1, ink);
          if (j > 1) r(10 * d - j + 2, 2 + j, j * 2 - 3, 1, glint);
        }
    b(0, 14, 12, 11, ink, hair, glint);
    for (const d of [-1, 1]) {
      r(d * 10 - 1, 13, 3, 12, hair);
      r(d * 10, 15, 1, 8, glint);
    }
  }
  if (back) {
    if (snow || veil) {
      o(0, 21, 9, 9, ink);
      o(0, 20, 8, 9, hair);
      r(-5, 14, 2, 11, glint);
    }
    return;
  }
  c.translate(side ? 2 : 0, 0);
  if (monk) {
    for (const d of [-1, 1]) {
      b(d * 11, 18, 2, 3, shade, skin, white);
      r(d * 6 - 2, 20, 4, 1, "#f28762");
    }
    for (const x of [-3, 0, 3]) r(x, 9, 1, 1, shade);
    r(0, 13, 1, 2, red);
    r(-2, 21, 5, 1, "#9f4725");
    r(-1, 22, 3, 1, "#9f4725");
  } else {
    // Half widths of the jaw at each row, from brow to chin.
    const profile = war
      ? [11, 11, 11, 11, 11, 11, 11, 11, 11, 10, 10, 9]
      : veil
        ? [9, 9, 9, 9, 9, 9, 8, 7, 6, 5, 3, 1]
        : [9, 9, 9, 9, 9, 9, 8, 8, 7, 6, 5, 3];
    profile.forEach((v, j) => {
      r(-v - 1, 14 + j, 2 * v + 3, 1, ink);
      r(-v, 13 + j, 2 * v + 1, 1, shade);
      r(1 - v, 13 + j, 2 * v - 2, 1, skin);
    });
    if (war) {
      r(-10, 22, 21, 3, "#7c3824");
      r(-3, 22, 7, 1, ink);
      r(-1, 19, 3, 2, "#af5525");
      for (let j = -9; j <= 9; j += 2) {
        r(j, 23 + (Math.abs(j) % 3) - 1, 1, 2, ink);
      }
    } else {
      for (let x = -9; x <= 9; x++) {
        const n = veil ? Math.floor((9 - x) / 3) : Math.floor(Math.abs(x) / 2);
        r(x, 10, 1, n + 2, ink);
        r(x, 9, 1, n + 2, hair);
      }
      r(-9, 9, 5, 1, glint);
      if (snow) {
        r(-12, 12, 6, 2, white);
        r(-10, 10, 2, 6, trim);
        r(-10, 12, 2, 2, gold);
        r(-1, 22, 3, 1, "#a84253");
      } else
        for (let j = 0; j < 7; j++) {
          const a = 8 - j;
          r(-a, 20 + j, 2 * a + 1, 1, j % 3 ? "#341649" : "#762d97");
        }
    }
  }
  for (const d of [-1, 1]) {
    const x = d * (war || monk ? 5 : 4);
    if (war) {
      l(d * 8 - 1, 13, d * 2 - 1, 15, ink, 2);
      r(x - 2, 17, 5, 2, white);
      r(x - 1, 17, 2, 3, ink);
      l(d * 10, 18, d * 7, 23, hair, 2);
    } else if (monk) {
      r(x - 2, 14, 4, 1, "#984e2c");
      r(x - 1, 17, 3, 1, ink);
      r(x - 2, 18, 1, 1, ink);
      r(x + 2, 18, 1, 1, ink);
    } else if (veil) {
      l(d * 8, 15, d * 2, 18, "#cb267d", 2);
      l(d * 8, 16, d * 2, 19, ink);
      r(x, 18, 2, 2, "#ee57f7");
      r(x, 18, 1, 1, white);
    } else {
      r(x - 1, 15, 3, 1, "#855859");
      r(x - 1, 17, 3, 4, ink);
      r(x - 1, 17, 1, 1, white);
      r(x, 20, 1, 1, "#3bbfff");
      r(d * 6 - 1, 21, 3, 1, "#ff9993");
    }
  }
}
function human(
  c: CanvasRenderingContext2D,
  id: number,
  color: string,
  dir: string,
  step: number,
) {
  const { rect: r, oval: o, line: l, ball: b } = pixels(c);
  const hair = ["#384575", "#8c2c26", "#135567", "#793681", "#984323"][id % 5];
  const shine = ["#718dd4", "#fc722c", "#38d6af", "#ea7ff3", "#ff9534"][id % 5];
  const trim = "#513052",
    skin = "#ffcc88";
  c.translate(20, step ? -1 : 0);
  if (dir === "left") c.scale(-1, 1);
  for (const d of [-1, 1]) {
    const foot = 34 + step * d * 2;
    r(d * 4 - 2, 31, 5, foot - 27, ink);
    r(d * 4 - 2, foot, 4, 2, "#814335");
    r(d * 4 - 1, foot, 3, 1, gold);
    if (id % 3 === 0) b(d * 10, 11, 4, 5, trim, hair, shine);
    if (id % 3 === 1) b(d * 10, 20, 4, 9, trim, hair, shine);
    b(d * 8, 28, 3, 4, trim, color, white);
    r(d * 8 - 1, 30, 3, 2, skin);
  }
  r(-7, 21, 15, 13, ink);
  r(-6, 22, 13, 11, color);
  l(-5, 23, 3, 32, white, 2);
  l(4, 23, -3, 32, trim);
  r(-7, 28, 15, 3, trim);
  r(-6, 28, 13, 1, gold);
  r(-1, 28, 3, 3, white);
  b(0, 6, 6, 5, trim, hair, shine);
  r(-5, 7, 11, 2, gold);
  b(0, 15, 12, 10, trim, hair, shine);
  for (const d of [-1, 1]) {
    r(d * 10 - 1, 15, 3, 8, ink);
    r(d * 10, 15, 2, 6, hair);
  }
  if (dir === "up") {
    r(-6, 15, 13, 2, shine);
    return;
  }
  c.translate(dir === "down" ? 0 : 2, 0);
  o(0, 19, 9, 6, ink);
  o(0, 19, 8, 5, skin);
  r(-7, 17, 15, 4, "#ffe3a6");
  for (let i = -8; i <= 8; i++) {
    const h = 3 + ((i + 9) % 5);
    r(i, 10, 1, h + 1, ink);
    r(i, 9, 1, h, hair);
  }
  r(-8, 10, 5, 2, shine);
  r(0, 9, 4, 1, shine);
  for (const d of [-1, 1]) {
    const x = d * 4;
    r(x - 1, 17, 3, 5, ink);
    r(x - 1, 17, 1, 2, "white");
    r(x, 20, 1, 1, shine);
    r(d * 6 - 1, 21, 3, 1, "#ff8b69");
  }
  r(-1, 22, 3, 1, "#a24636");
  r(-10, 12, 4, 4, gold);
  r(-9, 13, 2, 2, color);
}
export function avatar(
  scene: Phaser.Scene,
  x: number,
  y: number,
  id: number,
  color?: string,
) {
  const a = scene.add.container(x, y);
  function frame(dir: string, step: number) {
    const key = [color || "mob", id, dir, step].join(":");
    if (!scene.textures.exists(key)) {
      const tex = scene.textures.createCanvas(key, 40, 40)!,
        c = tex.context;
      pixels(c).oval(20, 36, 13, 3, "#172b26a8");
      if (color && schools[id]?.color === color) disciple(c, id, dir, step);
      else if (color) human(c, id, color, dir, step);
      else creature(c, id);
      tex.refresh();
    }
    return key;
  }
  const image = scene.add.image(0, -34, frame("down", 0)).setScale(2);
  a.add(image);
  return Object.assign(a, {
    pose(dir: string, step: number) {
      const key = frame(dir, step);
      if (image.texture.key !== key) image.setTexture(key);
    },
  });
}
