import Phaser from "phaser";
export const W = 1600,
  H = 2080;
export function town(scene: Phaser.Scene) {
  const walls = scene.physics.add.staticGroup();
  const texture = scene.textures.get("town") as Phaser.Textures.CanvasTexture;
  const fresh = !scene.textures.exists("town");
  const tex = fresh ? scene.textures.createCanvas("town", 400, 520)! : texture;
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
  const grass = "#84cc44";
  rect(0, 0, 400, 520, grass);
  for (let i = 0; i < 5200; i++)
    rect((i * 137) % 401, (i * 193) % 521, 2, 1, i % 2 ? "#afe653" : "#6abc39");
  for (let y = 0; y < 520; y += 12)
    for (let x = 0; x < 400; x += 16) {
      if (
        (x < 144 || x > 240) &&
        (y < 180 || y > 336) &&
        (y < 84 || y > 108) &&
        (y < 408 || y > 432)
      )
        continue;
      if ((x < 96 || x > 288) && y >= 180 && y <= 336 && Math.abs(y - 264) > 24)
        continue;
      const n = (x * 3 + y * 7) % 13;
      rect(x, y, 16, 12, "#8eafa6");
      rect(x, y, 15, 11, n < 4 ? "#b4cbc1" : "#bfd2c7");
      rect(x, y, 15, 1, "#d5e1cf");
      rect(x, y, 1, 11, "#ceded2");
      if (n < 5) {
        rect(x + 4, y + 6, 3, 1, "#a5bbb4");
        rect(x + 7, y + 5, 1, 1, "#a5bbb4");
      }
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
        ["#303b45", "#88959b", "#616d78", "#525e68"][j % 4],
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
  for (const y of [76, 180, 392, 500]) for (const x of [62, 338]) house(x, y);
  for (const x of [149, 251]) house(x, 165);
  for (const x of [22, 112, 288, 378])
    for (const y of [46, 127, 229, 321, 453]) tree(x, y);
  for (const x of [145, 255]) tree(x, 338);
  for (const x of [132, 268]) lamp(x, 211);
  for (const x of [74, 326])
    for (const y of [217, 310]) {
      block(x, y - 4, 22, 15);
      oval(x, y - 3, 12, 7, "#46575e");
      oval(x - 1, y - 6, 10, 6, "#82969a");
      oval(x - 4, y - 9, 5, 3, "#c4cdbe");
    }
  tex.refresh();
  scene.add.image(0, 0, "town").setOrigin(0).setScale(4);
  return walls;
}
