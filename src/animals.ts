import { brush } from "./art";
export function animal(
  c: CanvasRenderingContext2D,
  id: number,
  dir: string,
  stride: number,
  blink: boolean,
  phase: number,
) {
  const { oval: o, line: l, path: p, grad: g, shadow, ink } = brush(c, 1.65);
  const fur = [
    "#777781",
    "#f7e6d7",
    "#e87829",
    "#68b998",
    "#dfa535",
    "#834595",
    "#398ecc",
    "#db7290",
  ][id];
  const shade = [
    "#454550",
    "#b4817d",
    "#992f15",
    "#267879",
    "#ad592b",
    "#392254",
    "#234584",
    "#8c3d66",
  ][id];
  const cream = "#fff0bc",
    rock = id === 0,
    rabbit = id === 1,
    fox = id === 2,
    turtle = id === 3,
    cat = id === 4,
    bat = id === 5,
    dragon = id === 6,
    armor = id === 7;
  const flight = bat || dragon,
    wing = Math.sin(phase * 2),
    breath = Math.sin(phase);
  const bob = flight
    ? wing * 4 - 9
    : -Math.abs(Math.sin(stride)) * (rabbit ? 10 : 3);
  shadow(0, 1, 42 + bob * 0.54, 10 + bob * 0.15);
  if (dir === "right") c.scale(-1, 1);
  const paint = g(-14, -60, 15, 55, cream, fur, fur, shade);
  function eye(x: number, y: number, size: number) {
    if (blink) {
      l(
        "M" + (x - size) + " " + y + "q" + size + " 3 " + size * 2 + " 0",
        ink,
        2,
      );
      return;
    }
    o(x, y, size + 1, size * 1.23, cream, true);
    o(x - 0.8, y, size, size * 1.22, bat ? "#e84c21" : ink);
    o(x - 1.8, y - 2, size * 0.44, size * 0.44, "#fff");
  }
  function legs(front: boolean) {
    for (let i = 0; i < 2; i++) {
      const k = (front ? 1 : -1) * (i ? 1 : -1),
        x = (i ? 21 : -21) + (front ? -5 : 6),
        s = Math.sin(stride) * k;
      const y =
        -6 +
        (front ? 0 : -5) -
        Math.max(0, Math.cos(stride) * k) * Number(stride !== 0) * 8;
      c.save();
      c.translate(x + s * 8, y);
      o(
        -s * 4,
        -9,
        9,
        rabbit && i ? 15 : 12,
        front ? paint : shade,
        true,
        s * 0.6,
      );
      o(
        -3,
        0,
        rabbit ? 14 : 10,
        5,
        front ? (fox || cat ? cream : fur) : shade,
        true,
      );
      l("M-7 -2v4M-3 -2v4", shade, 1);
      c.restore();
    }
  }
  if (!flight && !rock) legs(false);
  c.save();
  c.translate(0, bob);
  c.scale(1 + 0.012 * breath, 1 + 0.045 * breath);
  if (rock) {
    c.rotate(0.08 * Math.sin(stride));
    for (const d of [-1, 1]) {
      o(d * 35, -17 + breath * d * 3, 12, 13, paint, true);
      o(d * 25, -7, 12, 7, shade, true);
    }
    p(
      "M-37 -8L-42 -39L-29 -61L-2 -73L25 -67L42 -40L37 -12L21 -4L-23 -3Z",
      g(-12, -67, 23, 57, "#d8cfaa", "#818698", "#454457"),
    );
    p(
      "M-41 -39L-29 -60L-3 -72L21 -66L-3 -51L-21 -45L-30 -25Z",
      "#ccc8aa",
      false,
    );
    l(
      "M-2 -62L5 -50L-6 -41L-2 -34M-6 -41L-16 -45M32 -53L22 -43L27 -26L17 -12M-31 -6L-21 -21L-26 -30",
      ink,
      2.5,
    );
    for (let j = 0; j < 17; j++) {
      const x = j * 3 - 29,
        y = -58 - 12 * Math.sin(j * 0.19);
      o(x, y, 7, 6, "#43622e");
      o(x - 1, y - 3, 5, 4, j % 3 ? "#80a12f" : "#b4bf38");
    }
    for (const d of [-1, 1]) {
      o(d * 13, -30, 8, 6, ink, false, -d * 0.27);
      o(d * 13, -30, 5, blink ? 0.7 : 3, "#8de5ee", false, -d * 0.27);
    }
    l("M-8 -17h15", ink, 2);
    c.restore();
    return;
  }
  if (fox || cat || dragon || armor) {
    c.save();
    c.translate(21, -22);
    c.rotate(breath * 0.26);
    if (fox) {
      p("M-6 4C-2 -35 24 -13 31 -57Q63 -8 11 9Z", paint);
      p(
        "M8 -23Q30 -34 31 -57Q48 -33 36 -17L31 -25L29 -14L24 -24L17 -16Z",
        cream,
        false,
      );
      l("M0 -8Q25 -13 32 -33", "#fcc264", 2);
    } else if (cat) {
      l("M-3 0C56 3 8 -51 38 -52", ink, 14);
      l("M-3 0C56 3 8 -51 38 -52", fur, 10);
      l("M21 -22l10 -1M21 -34l10 -2M29 -50l10 -2", "#633d42", 6);
    } else {
      p("M-5 -12Q36 -9 43 -45Q50 4 1 13Z", paint);
      for (let i = 0; i < 4; i++)
        o(10 + i * 9, -9 - i * i * 1.4, 7 - i, 4, cream, true, -0.4);
    }
    c.restore();
  }
  if (bat || dragon) {
    for (const d of [-1, 1]) {
      c.save();
      c.translate(dragon ? 6 : 0, dragon ? -43 : -40);
      c.scale(d * (dragon ? 0.78 : 1), dragon ? 0.8 : 1);
      c.rotate(wing * 0.29);
      p(
        "M0 8Q25 -42 69 -31Q53 -19 65 6Q43 -8 41 18Q19 1 10 26Z",
        g(9, -36, 9, 58, dragon ? "#9ae1dd" : "#df8ade", fur, shade),
      );
      l("M4 7Q31 -35 67 -31M33 -23L41 16M33 -23Q55 -9 62 2", shade, 2.6);
      l("M10 3Q31 -29 61 -29", "#fff7c788", 1.6);
      c.restore();
    }
  }
  if (bat) {
    o(0, -31, 20, 26, shade, true);
    for (const d of [-1, 1]) {
      o(d * 8, -9, 5, 6, ink);
      o(d * 17, -53, 9, 17, fur, true, d * 0.55);
      o(d * 17, -53, 5, 11, "#ed8e99", false, d * 0.55);
    }
    o(0, -35, 26, 21, paint, true);
    for (const d of [-1, 1]) {
      eye(10 * d, -36, 5);
      l("M" + 4 * d + " -40l" + 13 * d + " -5", ink, 3);
    }
    p("M-11 -28Q0 -21 11 -28L7 -18L5 -25H-5L-8 -18Z", cream);
    c.restore();
    return;
  }
  if (rabbit) o(36, -27, 12, 12, cream, true);
  o(2, -30, 34, 22, paint, true);
  if (turtle || armor) {
    const shell = turtle ? "#21897c" : "#c6517f";
    o(8, -37, 36, 27, shell, true);
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 4; k++) {
        const x = k * 15 - 14,
          y = -53 + j * 13 + (k === 1 || k === 2 ? -4 : 2);
        o(
          x,
          y,
          10,
          10,
          g(x, y - 10, 0, 20, turtle ? "#c4e778" : "#ffc4c7", fur, shell),
          true,
        );
        l("M" + (x - 6) + " " + y + "q4 -8 10 -5", cream, 1.4);
      }
    o(5, -21, 39, 7, turtle ? "#eed57a" : "#9f406b", true);
    if (turtle)
      for (let j = 0; j < 5; j++) {
        const y = -67 - 8 * Math.sin(j + phase),
          x = j * 18 - 42;
        o(x, y, j + 3, j + 3, "#6ed5ee88", true);
        o(x - 2, y - 2, 1.6, 1.6, "white");
      }
  } else {
    for (let j = 0; j < 8; j++)
      l(
        "M" + (j * 5 - 16) + " " + (-31 + 4 * Math.sin(j)) + "l3 4 1 -4",
        shade,
        1,
      );
    if (cat)
      p("M15 -50L-1 -32L10 -33L3 -18L26 -39H15L23 -49Z", "#543044", false);
    if (dragon)
      for (let j = 0; j < 5; j++)
        o(j * 8 - 11, -34 + 4 * Math.sin(j), 5, 4, "#77d5c2", true);
  }
  c.restore();
  if (!flight) legs(true);
  else for (const x of [-11, 21]) o(x, -20 + bob, 7, 9, fur, true);
  c.save();
  c.translate(
    turtle || armor ? -36 : -26,
    (turtle ? -29 : dragon ? -54 : -43) + bob + breath,
  );
  c.scale(turtle ? 0.75 : 1, turtle ? 0.75 : 1);
  if (rabbit) {
    for (const d of [-1, 1]) {
      const a = d * 0.35 + 0.12 * wing;
      o(d * 10, -23, 8, 23, paint, true, a);
      o(d * 10, -24, 4, 17, "#eb9191", false, a);
    }
  } else if (!turtle)
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      p("M2 -13L21 -33L18 -6Z", paint);
      p("M10 -14L18 -26L16 -12Z", shade, false);
      if (dragon || armor) p("M4 -12Q15 -19 6 -33Q25 -18 14 -7Z", cream);
      c.restore();
    }
  if (fox) p("M-23 -5Q-8 -28 15 -14L26 5L13 3L17 9L-11 17L-30 6Z", paint);
  else o(0, 0, 22, 18, paint, true);
  if (!turtle && !armor)
    for (const d of [-1, 1])
      l(
        "M" + d * 15 + " 6l" + d * 14 + " -2M" + d * 15 + " 9l" + d * 12 + " 2",
        shade,
        1,
      );
  if (cat || dragon)
    for (const d of [-1, 0, 1]) l("M" + d * 6 + " -16l-2 7", shade, 3);
  if (armor) p("M-23 -4Q-21 -29 8 -21L22 -8L2 -12L-4 -5L-10 -11Z", "#eb8fa0");
  for (const x of [-13, 5]) {
    eye(x, -1, 4);
    if (fox || dragon) l("M" + x + " -6l" + (x < 0 ? -6 : 6) + " -4", ink, 2);
  }
  o(-6, 9, dragon ? 15 : 11, 7, cream);
  if (armor) {
    o(-6, 8, 9, 6, "#ee9997", true);
    for (const x of [-9, -3]) o(x, 8, 1.5, 2, ink);
  } else if (turtle || dragon) l("M-16 8Q-9 14 2 8", ink, 1.4);
  else {
    o(-7, 6, 3, 2, ink);
    l("M-7 7v4l-4 1M-7 11l4 1");
  }
  c.restore();
  if (rabbit) {
    o(17, -21 + bob, 16, 15, paint, true);
    o(11 + Math.sin(stride) * 7, -5 + bob, 18, 5, cream, true);
  }
}
