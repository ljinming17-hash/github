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
// Each species is drawn around its own grounded silhouette.
function creature(c: CanvasRenderingContext2D, id: number) {
  const { oval: o, grad: g, path: p, line: l, ink } = brush(c, 1.5);
  const ivory = "#fff2c9";
  function eye(x: number, y: number, r = 3) {
    o(x, y, r, r * 1.22, "#281936");
    o(x - 1, y - 1, r * 0.43, r * 0.43, "#fff");
  }
  function feet(col: string) {
    for (const [x, y] of [
      [-14, -10],
      [18, -10],
      [-22, -5],
      [10, -5],
    ]) {
      o(x, y - 4, 5.5, 9, col, true, -0.2);
      o(x - 2, y + 1, 7, 3.9, col, true);
    }
  }
  if (id === 0) {
    const stone = g(-20, -53, 26, 52, "#d9e7d7", "#9095a1", "#494956");
    for (const d of [-1, 1]) o(28 * d, -15, 8, 10, stone, true, d * 0.35);
    p(
      "M-30 -13L-29 -34L-18 -49L4 -55L22 -46L32 -26L27 -10L14 -3L-16 -4Z",
      stone,
    );
    p("M-28 -34L-18 -49L4 -54L19 -44L-4 -36L-17 -21Z", "#cbd5c3", false);
    p("M27 -11L14 -4L-15 -5L-26 -12L7 -8L26 -32Z", "#595466", false);
    l(
      "M-3 -49L3 -40L-4 -32L1 -26 M-4 -32L-12 -35 M25 -34L17 -29L21 -19L14 -12 M-20 -6L-15 -15L-20 -22",
      ink,
      2,
    );
    for (const [x, y] of [
      [-16, -44],
      [-9, -50],
      [1, -51],
      [9, -49],
      [16, -45],
      [-23, -37],
    ]) {
      o(x, y, 7, 5, "#315b2e");
      o(x, y - 2, 6, 4, "#89c52d");
      o(x - 2, y - 3, 2, 1, "#d8ef5d");
    }
    l(
      "M-3 -54Q-9 -67 -15 -62Q-13 -54 -3 -54M-3 -54Q2 -67 9 -63Q8 -56 -3 -54",
      "#498227",
      3,
    );
    for (const d of [-1, 1]) {
      o(d * 9, -23, 6, 4, ink, false, -d * 0.25);
      o(d * 9, -23, 3, 1.9, "#83fff5");
    }
  } else if (id === 1) {
    const fur = g(-15, -52, 18, 48, "#fff", "#fff4df", "#c6a3a8");
    o(29, -20, 10, 9, "#fff", true);
    o(2, -13, 10, 10, fur, true);
    o(-22, -9, 6, 8, fur, true);
    o(3, -22, 25, 19, fur, true);
    o(13, -18, 14, 15, fur, true);
    o(6, -5, 16, 5, fur, true);
    o(-14, -6, 7, 6, fur, true);
    for (const [x, a] of [
      [-19, -0.25],
      [-5, 0.34],
    ]) {
      o(x, -55, 7, 22, fur, true, a);
      o(x, -55, 3.4, 17, "#f891a5", false, a);
    }
    o(-17, -32, 18, 16, fur, true);
    o(-26, -26, 10, 7, "#fffaf0");
    eye(-20, -33, 3.6);
    o(-34, -28, 3, 2, "#e55c81");
    l("M-16 -24l10 -2 M-16 -22l9 2", "#895651", 0.9);
  } else if (id === 2) {
    const fur = g(-8, -40, 10, 35, "#ffca48", "#fe7b21", "#ae341a");
    p(
      "M10 -13C24 -20 16 -38 29 -48L28 -36Q44 -49 35 -71C58 -40 45 -12 20 -10Z",
      g(25, -61, 7, 44, "#fffbc0", "#ffc11b", "#ff5020", "#a51d20"),
    );
    p("M21 -17Q39 -29 37 -47Q48 -22 21 -17", "#fff39a", false);
    feet("#73312b");
    o(3, -22, 23, 13, fur, true);
    p("M-28 -30L-34 -57L-15 -46L0 -60L-2 -38L4 -30L-19 -16L-40 -29Z", fur);
    p("M-30 -51L-26 -39L-21 -44Z M-9 -45L-3 -53L-6 -40Z", "#732932", false);
    p("M-39 -29L-20 -31L2 -30L-19 -17Z", ivory, false);
    o(-35, -28, 4, 3, ink);
    l("M-26 -36L-21 -33M-15 -33L-8 -37", ink, 3);
  } else if (id === 3) {
    feet("#65cea1");
    o(
      4,
      -24,
      26,
      21,
      g(-9, -44, 16, 42, "#87eeda", "#19978a", "#195b7a"),
      true,
    );
    l(
      "M-18 -31L-7 -30L0 -42M-7 -30L1 -18L16 -19L20 -32L9 -44M16 -19L23 -12M20 -32L28 -31",
      "#a5ffce",
      2,
    );
    o(4, -15, 29, 6, "#f2cd76", true);
    o(-25, -20, 14, 12, "#7ee2bc", true);
    eye(-28, -22);
    l("M-38 -17Q-31 -13 -27 -16");
    for (const [x, y, r] of [
      [-36, -39, 5],
      [-21, -53, 8],
      [14, -59, 5],
      [33, -37, 4],
    ]) {
      o(x, y, r, r, "#8ceeffaa", true);
      o(x - 2, y - 2, 2, 1.5, "white");
    }
  } else if (id === 4) {
    const fur = g(-15, -38, 20, 34, "#fff288", "#ffbb20", "#df6822");
    l("M15 -19Q43 -15 36 -41L32 -53L40 -65", ink, 10);
    l("M15 -19Q43 -15 36 -41L32 -53L40 -65", "#ffbd21", 7);
    l("M36 -41L32 -53L40 -65", "#503351", 6);
    feet("#fff2b3");
    o(2, -22, 24, 14, fur, true);
    p(
      "M-33 -33L-34 -57L-19 -48L-3 -58L1 -35Q0 -17 -19 -18Q-33 -19 -33 -33Z",
      fur,
    );
    p(
      "M-33 -55L-25 -48L-32 -43Z M-4 -56L-11 -47L-2 -44Z M9 -37L-1 -24L8 -24L5 -13L20 -28L12 -28L17 -35Z",
      "#432e53",
      false,
    );
    p("M-16 -48L-23 -39L-18 -39L-20 -33L-12 -42L-17 -42Z", "#693252", false);
    for (const x of [-26, -10]) {
      o(x, -32, 4, 4, "#9dffea", true);
      o(x, -32, 1.4, 4, ink);
    }
    l(
      "M-20 -27L-18 -25L-16 -27M-32 -27L-42 -31M-32 -25L-42 -24M-5 -27L4 -31M-5 -25L4 -24",
    );
  } else {
    const wing = g(0, -69, 14, 48, "#eb98fc", "#813ab5", "#40225d");
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      p(
        "M3 -57Q18 -77 46 -67Q35 -56 45 -39Q32 -44 31 -25Q19 -32 12 -15Z",
        wing,
      );
      l("M7 -53Q24 -66 45 -67M23 -61L31 -25M23 -61L44 -39", "#432454", 2);
      c.restore();
    }
    l("M-6 -69L-3 -76M6 -69L4 -76", ink, 3);
    o(0, -53, 12, 18, wing, true);
    p(
      "M-16 -37L-21 -55L-6 -45Q0 -49 6 -45L21 -55L16 -36Q23 -14 0 -11Q-23 -14 -16 -37Z",
      wing,
    );
    for (const d of [-1, 1]) {
      o(d * 8, -31, 5, 3, "#ff602e", true, -d * 0.35);
      p("M" + (d * 6 - 2) + " -23h5l-2 8Z", ivory);
    }
  }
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
      creature(c, id);
      tex.refresh();
      return key;
    }
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      c.translate(0, Math.min(0, d * step * 5));
      o(8, -5, 7, 5, "#422137", true);
      line("M4 -6 Q8 -8 12 -6", "#ffe5a6", 1.7);
      c.restore();
    }
    {
      path(
        "M-8 -32 Q-24 -33 -20 -14 L-13 -12 L-16 -8 Q0 -2 16 -8 L13 -13 L21 -16 Q22 -33 8 -32Z",
        cloth,
      );
      line("M-10 -29 L8 -9 M11 -29 L-6 -10", "#fff7da", 2.4);
      line("M-12 -17 Q0 -14 12 -17", "#38203d", 5);
      line("M-12 -17 Q0 -14 12 -17", "#efa53b", 2);
      o(0, -16, 3, 3, "#ffe765", true);
      for (const d of [-1, 1]) o(d * 17, -15, 3.5, 4, "#ffd4a1", true);
    }
    c.translate(turn, 0);
    {
      for (const d of [-1, 1]) {
        o(d * 19, -39, 5, 6, "#ffbd88", true);
        if (id % 2 || id === 2) o(d * 18, -34, 6, 14, hair, true, d * -0.3);
        if (id % 3 === 0) o(d * 16, -58, 8, 8, hair, true);
      }
      o(0, -65, 10, 8, hair, true);
      o(0, -60, 11, 3, "#fcb73b", true);
    }
    o(
      0,
      -42,
      23,
      19,
      g(-8, -57, 10, 34, "#fff2c6", "#ffd597", "#f39473"),
      true,
    );
    if (back) o(0, -43, 23, 21, hair, true);
    else {
      path(
        "M-21 -32 Q-31 -58 -9 -63 Q19 -70 24 -50 L21 -33 Q18 -44 12 -48 L15 -42 Q6 -44 3 -54 Q2 -46 -10 -44 L-6 -52 Q-17 -42 -21 -32Z",
        hair,
      );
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
    {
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
