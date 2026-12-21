import Phaser from "phaser";
export const W = 4000,
  H = 1600;
export function town(scene: Phaser.Scene) {
  const walls = scene.physics.add.staticGroup();
  const texture = scene.textures.get("town") as Phaser.Textures.CanvasTexture;
  const fresh = !scene.textures.exists("town");
  const tex = fresh ? scene.textures.createCanvas("town", 1000, 400)! : texture;
  const c = tex.context;
  function rect(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), w, h);
  }
  function oval(x: number, y: number, w: number, h: number, color: string) {
    for (let i = -h; i <= h; i++) {
      const a = Math.round(w * Math.sqrt(1 - (i * i) / (h + 0.4) ** 2));
      rect(x - a, y + i, 2 * a + 1, 1, color);
    }
  }
  function block(x: number, y: number, w: number, h: number) {
    const z = scene.add.zone(x * 4, y * 4, w * 4, h * 4);
    walls.add(z);
  }
  let seed = 31;
  const rand = (n: number) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  rect(0, 0, 1000, 400, "#83d642");
  for (let i = 0; i < 4500; i++) {
    const x = rand(1000),
      y = rand(400);
    oval(x, y, rand(8) + 1, rand(4), i % 2 ? "#77ce3c" : "#92de4a");
  }
  for (let i = 0; i < 8500; i++) {
    const x = rand(1000),
      y = rand(400);
    rect(x, y, 2, 2, "#48ac37");
    rect(x + 2, y - 1, 1, 2, "#c2ef54");
    if (i % 7 === 0) {
      rect(x - 1, y - 2, 3, 2, ["#fffec5", "#ff7081", "#ffde19"][i % 3]);
      rect(x, y - 3, 1, 2, "#fffab3");
    }
  }
  for (let y = 0; y < 400; y += 6)
    for (let x = -rand(10); x < 1000; x += 11) {
      if (
        Math.abs(y - 256 - 12 * Math.sin(x / 43)) > 18 + rand(6) &&
        Math.abs(x - 195 - 10 * Math.cos(y / 26)) > 16 &&
        Math.abs(x - 521 - 14 * Math.sin(y / 42)) > 12 &&
        Math.abs(x - 850 + 12 * Math.sin(y / 37)) > 13
      )
        continue;
      rect(x, y, 11, 6, "#8e9687");
      rect(x + 1, y, 9, 6, "#d3ccac");
      rect(x, y + 1, 11, 4, ["#bcbba9", "#c5c5b3", "#b6b7aa"][rand(3)]);
      rect(x + 2, y + 1, 5, 1, "#e2dec5");
    }
  function tree(x: number, y: number) {
    block(x, y - 7, 24, 19);
    oval(x, y, 14, 4, "#538c42");
    rect(x - 4, y - 17, 9, 18, "#53391d");
    rect(x - 2, y - 14, 4, 14, "#a96027");
    for (const [a, b] of [
      [0, -16],
      [-8, -20],
      [8, -21],
      [0, -28],
    ]) {
      oval(x + a, y + b, 11, 10, "#195b31");
      oval(x + a, y + b - 1, 10, 9, "#27952b");
      oval(x + a - 1, y + b - 3, 9, 7, "#61ce19");
      oval(x + a - 4, y + b - 6, 5, 3, "#a6ed27");
    }
  }
  function fruit(x: number, y: number) {
    tree(x, y);
    for (const [a, b] of [
      [0, -25],
      [11, -21],
      [-11, -17],
      [-5, -32],
      [4, -12],
    ]) {
      oval(x + a, y + b, 2, 2, "#8d4114");
      oval(x + a, y + b - 1, 2, 2, x % 3 ? "#ff3921" : "#ffbb05");
      rect(x + a - 1, y + b - 2, 2, 1, "#fff399");
    }
  }
  function lamp(x: number, y: number) {
    block(x, y - 4, 10, 11);
    rect(x - 1, y - 31, 3, 32, "#71361f");
    rect(x - 4, y - 2, 9, 4, "#475556");
    rect(x - 4, y - 31, 9, 14, "#722722");
    oval(x, y - 24, 6, 6, "#c52513");
    oval(x, y - 25, 5, 5, "#ff4920");
    rect(x - 3, y - 28, 2, 6, "#ffae2d");
    rect(x - 3, y - 18, 7, 2, "#ffca30");
  }
  function house(x: number, y: number) {
    block(x, y - 23, 72, 51);
    rect(x - 35, y - 34, 70, 34, "#542c1d");
    rect(x - 33, y - 32, 66, 30, "#bd703a");
    for (const a of [-24, 0, 24]) {
      rect(x + a - 8, y - 23, 16, a ? 14 : 23, "#351e19");
      if (a)
        for (let j = -6; j < 8; j += 4)
          rect(x + a + j, y - 22, 1, 12, "#d18a49");
    }
    rect(x - 11, y - 2, 22, 4, "#7a827c");
    rect(x - 10, y - 2, 20, 2, "#e0dccc");
    for (let j = 0; j < 23; j++) {
      const w = 31 + Math.floor(j / 2);
      rect(
        x - w,
        y - 49 + j,
        2 * w,
        1,
        x === 112 || x > 400
          ? ["#9f531f", "#efad36", "#ffda64", "#ca8028"][j % 4]
          : ["#303b45", "#88959b", "#616d78", "#525e68"][j % 4],
      );
      for (let i = -w + 2; i < w; i += 5)
        rect(x + i, y - 49 + j, 1, 1, "#a4adb0");
    }
    rect(x - 43, y - 28, 86, 3, "#293840");
    rect(x - 32, y - 51, 64, 3, "#384551");
    rect(x - 30, y - 51, 60, 1, "#ccd1c9");
    for (const d of [-1, 1]) {
      rect(x + d * 41 - 2, y - 31, 4, 5, "#303948");
      lamp(x + d * 38, y + 4);
    }
  }
  function pond(x: number, y: number) {
    block(x, y, 81, 38);
    for (const [i, col] of [
      "#448332",
      "#d5bd71",
      "#1498ad",
      "#36cbed",
    ].entries())
      oval(x, y, 48 - i * 2, 25 - i, col);
    for (let i = 0; i < 55; i++)
      rect(
        x - 33 + rand(62),
        y - 15 + rand(31),
        rand(6) + 1,
        1,
        i % 3 ? "#76e4fc" : "#ebffff",
      );
    for (const a of [-24, 17, 29]) {
      oval(x + a, y + 7, 5, 3, "#208b62");
      oval(x + a, y + 6, 5, 2, "#7cdb33");
      oval(x + a, y + 4, 2, 2, "#ff98c3");
    }
  }
  function fence(x: number, y: number, stone = false) {
    block(x, y - 2, 46, 7);
    for (const j of [-7, -3]) {
      rect(x - 23, y + j, 46, 4, stone ? "#52626c" : "#703619");
      rect(x - 23, y + j, 46, 2, stone ? "#b9c3bd" : "#ffbf69");
    }
    for (let j = -22; j <= 22; j += 11) {
      rect(x + j, y - 10, 4, 12, "#503723");
      rect(x + j, y - 10, 3, 10, stone ? "#83969c" : "#bf7637");
      rect(x + j, y - 10, 3, 2, "#ffedb3");
    }
  }
  function decor(x: number, y: number, i: number) {
    block(x, y - 3, 18, 10);
    oval(x, y, 13, 4, "#509b36");
    if (i === 0) {
      rect(x - 14, y - 26, 29, 26, "#fff2af");
      rect(x - 5, y - 15, 10, 15, "#603120");
      oval(x, y - 26, 22, 14, "#96242c");
      oval(x, y - 28, 21, 13, "#f03d2d");
      for (const a of [-13, 0, 13])
        oval(x + a, y - 29 - (a ? 0 : 6), 4, 3, "#fff2cc");
    } else if (i === 1) {
      for (const a of [-15, 15]) rect(x + a, y - 28, 3, 29, "#72401f");
      rect(x - 18, y - 11, 38, 12, "#8c4025");
      for (let a = -20; a < 20; a += 5)
        rect(x + a, y - 32, 5, 12, a % 2 ? "#fff1b0" : "#fe432c");
      for (let a = -14; a < 17; a += 6)
        oval(x + a, y - 12, 3, 3, a % 4 ? "#ffcd16" : "#ef4127");
    } else if (i === 2) {
      for (const a of [-13, 0, 13]) {
        rect(x + a - 4, y - 9, 9, 10, "#546572");
        oval(x + a, y - (a ? 6 : 13), a ? 5 : 11, a ? 3 : 6, "#d1d6c4");
      }
    } else if (i === 3) {
      rect(x - 10, y - 13, 21, 14, "#682c16");
      rect(x - 9, y - 12, 19, 11, "#c8551f");
      rect(x - 10, y - 8, 21, 2, "#ffde37");
      rect(x - 2, y - 9, 5, 6, "#ffe565");
    } else if (i === 4) {
      rect(x - 2, y - 21, 5, 22, "#59391d");
      rect(x - 13, y - 22, 27, 12, "#833f1b");
      rect(x - 12, y - 21, 25, 10, "#ffcc62");
      rect(x - 7, y - 17, 14, 2, "#663419");
      rect(x + 4, y - 19, 3, 6, "#663419");
    } else {
      rect(x - 11, y - 7, 23, 8, "#48586b");
      rect(x - 8, y - 22, 17, 16, "#9faeb2");
      oval(x, y - 25, 10, 9, "#697f8d");
      oval(x - 1, y - 27, 9, 8, "#c4d0c8");
      for (const a of [-4, 4]) rect(x + a, y - 27, 2, 5, "#425261");
    }
  }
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
  fence(148, 308);
  decor(87, 296, 0);
  decor(297, 232, 1);
  decor(210, 319, 2);
  decor(167, 329, 3);
  decor(280, 279, 4);
  decor(235, 221, 5);
  for (const x of [128, 268]) lamp(x, 293);
  for (let j = 0; j < 60; j++) {
    const t = (j * Math.PI) / 30;
    for (let a = j % 6 === 0 ? 0 : 15; a < 20; a++)
      rect(
        103 + a * Math.cos(t),
        314 + a * Math.sin(t),
        3,
        3,
        a === 19 ? "#572b17" : "#ac6028",
      );
  }
  oval(104, 315, 4, 4, "#ffcc64");
  tex.refresh();
  scene.add.image(0, 0, "town").setOrigin(0).setScale(4);
  return walls;
}
