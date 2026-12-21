import Phaser from "phaser";
import beasts from "./data/beasts.json";
export const density = Math.min(
  3,
  Math.max(
    2,
    Math.ceil(window.devicePixelRatio),
    Math.ceil(
      Math.min(screen.width / 1280, screen.height / 720) *
        window.devicePixelRatio,
    ),
  ),
);
export function brush(c: CanvasRenderingContext2D, width: number) {
  const ink = "#423337";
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
export function avatar(
  scene: Phaser.Scene,
  x: number,
  y: number,
  id: number,
  color?: string,
) {
  const a = scene.add.container(x, y),
    human = !!color;
  const tone = color || beasts[id].color;
  function texture(dir: string, step: number) {
    const key = ["art", tone, id, dir, step].join("-");
    if (scene.textures.exists(key)) return key;
    const tex = scene.textures.createCanvas(key, 288, 288)!,
      c = tex.context;
    c.scale(3, 3);
    c.translate(48, 84);
    const { oval: o, path, grad: g, shadow, line, ink } = brush(c, 1.45);
    shadow(0, -1, 28, 7);
    c.translate(0, -Math.abs(step) * 1.6);
    if (dir === "left") c.scale(-1, 1);
    const turn = dir === "left" || dir === "right" ? 4 : 0;
    const back = dir === "up";
    const cloth = g(-15, -52, 22, 51, "#fff9d6", tone, tone, "#503553");
    const hair = g(
      -12,
      -65,
      17,
      38,
      ...[
        ["#665477", "#332440", "#15182e"],
        ["#9b5038", "#672623", "#341e2d"],
        ["#668694", "#28445c", "#19233a"],
        ["#ad70b4", "#673975", "#321a51"],
        ["#bc7739", "#68341e", "#351f25"],
      ][id % 5],
    );
    if (!human) {
      if (id === 2)
        path(
          "M8 -8 Q46 -4 40 -47 Q35 -38 25 -37 Q5 -32 8 -8",
          g(21, -42, 5, 30, "#fff8ca", "#ffac39", "#e64313"),
        );
      if (id === 3)
        o(
          -6,
          -21,
          21,
          18,
          g(-18, -32, 30, 21, "#aadf54", "#198b70", "#0b5961"),
          true,
        );
      if (id === 5)
        for (const d of [-1, 1]) {
          c.save();
          c.scale(d, 1);
          path(
            "M13 -29 Q25 -52 45 -48 Q38 -40 43 -29 Q32 -31 32 -19 Q24 -24 14 -12",
            cloth,
          );
          c.restore();
        }
    }
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      c.translate(0, Math.min(0, d * step * 5));
      o(8, -5, 7, 5, human ? "#422137" : cloth, true);
      line("M4 -6 Q8 -8 12 -6", "#ffe5a6", 1.7);
      c.restore();
    }
    if (human) {
      path(
        "M-8 -32 Q-24 -33 -20 -14 L-13 -12 L-16 -8 Q0 -2 16 -8 L13 -13 L21 -16 Q22 -33 8 -32Z",
        cloth,
      );
      line("M-10 -29 L8 -9 M11 -29 L-6 -10", "#fff7da", 2.4);
      line("M-12 -17 Q0 -14 12 -17", "#38203d", 5);
      line("M-12 -17 Q0 -14 12 -17", "#efa53b", 2);
      o(0, -16, 3, 3, "#ffe765", true);
      for (const d of [-1, 1]) o(d * 17, -15, 3.5, 4, "#ffd4a1", true);
    } else {
      o(0, -19, 16, 14, cloth, true);
      o(0, -15, 9, 7, "#fff2bf");
      o(0, -18, 4, 4, "#f6bb37", true);
    }
    c.translate(turn, 0);
    if (human) {
      for (const d of [-1, 1]) {
        o(d * 19, -39, 5, 6, "#ffbd88", true);
        if (id % 2 || id === 2) o(d * 18, -34, 6, 14, hair, true, d * -0.3);
        if (id % 3 === 0) o(d * 16, -58, 8, 8, hair, true);
      }
      o(0, -65, 10, 8, hair, true);
      o(0, -60, 11, 3, "#fcb73b", true);
    } else
      for (const d of [-1, 1]) {
        c.save();
        c.scale(d, 1);
        if (id === 1) {
          o(12, -58, 6, 18, "#fff5de", true, 0.23);
          o(12, -58, 3, 13, "#ff9a9e", false, 0.23);
        } else if (id === 0) path("M5 -52 L9 -66 L17 -64 L22 -48Z", cloth);
        else if (id !== 3) {
          path("M4 -51 L22 -67 L21 -38Z", cloth);
          path("M12 -51 L19 -60 L18 -47Z", "#f4817c", false);
        }
        c.restore();
      }
    o(
      0,
      -42,
      23,
      19,
      human ? g(-8, -57, 10, 34, "#fff2c6", "#ffd597", "#f39473") : cloth,
      true,
    );
    if (human && back) o(0, -43, 23, 21, hair, true);
    else {
      if (human)
        path(
          "M-21 -32 Q-31 -58 -9 -63 Q19 -70 24 -50 L21 -33 Q18 -44 12 -48 L15 -42 Q6 -44 3 -54 Q2 -46 -10 -44 L-6 -52 Q-17 -42 -21 -32Z",
          hair,
        );
      else if (id === 4)
        path(
          "M-6 -59 L4 -59 L-1 -53 L5 -53 L-5 -45 L-2 -51 L-7 -51Z",
          "#734238",
          false,
        );
      else if (id === 0)
        path("M-9 -55 L-3 -61 L6 -60 L11 -54 L0 -48Z", "#95eff6");
      else if (id === 3) o(0, -54, 7, 4, "#69eff5", true);
      c.translate(turn, 0);
      for (const d of [-1, 1]) {
        const u = d * 10;
        o(u, -38, 3.45, 5.25, "#281832");
        o(u, -36, 2.4, 2, "#a4644f");
        o(u - 1, -40, 1.6, 1.8, "#ffffff");
        o(u * 1.44, -32, 3.7, 1.65, "#f47a7288");
      }
      line("M-3 -33 Q0 -29 3 -33", ink, 1.35);
    }
    if (human) {
      line("M-17 -53 Q-14 -58 -7 -58", "#ffffff57", 2.4);
      o(-17, -50, 3, 3, tone, true);
      o(-18, -51, 1, 1, "#fff");
    }
    tex.refresh();
    return key;
  }
  const sprite = scene.add.image(0, -36, texture("down", 0)).setScale(1 / 3);
  a.add(sprite);
  let last = "down0";
  return Object.assign(a, {
    pose(dir: string, step: number) {
      if (last !== dir + step) {
        last = dir + step;
        sprite.setTexture(texture(dir, step));
      }
    },
  });
}
