import { Base } from "./ui";
import type { Cue, Fighter } from "./game";
import Phaser from "phaser";

export type Figure = {
  body: Phaser.GameObjects.Container;
  bar: Phaser.GameObjects.Rectangle;
  value: Phaser.GameObjects.Text;
};
let audio: AudioContext | undefined;
let muted = false;
function tone(
  start: number,
  end: number,
  length: number,
  type: OscillatorType = "sine",
  delay = 0,
) {
  if (!audio || muted || audio.state === "closed") return;
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    now = audio.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(start, now);
  osc.frequency.exponentialRampToValueAtTime(end, now + length);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.065, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + length);
}
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const tau = Math.PI * 2;
export function effects(scene: Base, figures: Map<Fighter, Figure>) {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 540;
  scene.textures.addCanvas("演出", canvas);
  const c = canvas.getContext("2d")!;
  c.scale(0.75, 0.75);
  c.imageSmoothingEnabled = true;
  scene.add
    .image(0, 0, "演出")
    .setOrigin(0)
    .setScale(4 / 3)
    .setDepth(4000);
  scene.events.once("shutdown", () => scene.textures.remove("演出"));
  const mute = scene
    .label(1209, 90, muted ? "开启音效" : "静音", 18)
    .setBackgroundColor("#123c3b")
    .setPadding(12, 5)
    .setDepth(5000)
    .setInteractive({ useHandCursor: true });
  mute.on("pointerdown", () => {
    muted = !muted;
    mute.setText(muted ? "开启音效" : "静音");
    if (muted) audio?.suspend();
    else audio?.resume();
  });
  function words(
    x: number,
    y: number,
    text: string,
    size: number,
    color: string,
  ) {
    c.textAlign = "center";
    c.font = "bold " + size + "px Microsoft YaHei,monospace";
    c.lineJoin = "round";
    c.lineWidth = 5;
    c.strokeStyle = "#382036";
    c.strokeText(text, x, y);
    c.fillStyle = color;
    c.fillText(text, x, y);
  }
  function burst(x: number, y: number, r: number, color: string) {
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12;
      for (let d = 0; d < r; d += 4) {
        const w = d < r * 0.4 ? 10 : 5;
        c.fillStyle = d < r * 0.35 ? "#fff9b8" : color;
        c.fillRect(
          Math.round((x + d * Math.cos(a)) / 2) * 2,
          Math.round((y + d * Math.sin(a)) / 2) * 2,
          w,
          w,
        );
      }
    }
  }
  function ring(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    size = 3,
  ) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, tau);
    c.strokeStyle = color;
    c.lineWidth = size;
    c.stroke();
  }
  function sparks(t: number, col: string, up = false) {
    for (let j = 0; j < 30; j++) {
      const x = Math.cos(j * 2.4) * (up ? 54 : t * (66 + j * 2)),
        y = up
          ? 54 - ((t * 170 + j * 17) % 170)
          : Math.sin(j * 2.4) * t * (59 + j * 2);
      c.save();
      c.translate(x, y);
      c.rotate(Math.PI * 0.25);
      c.fillStyle = j % 2 ? col : "#fffece";
      const w = (1 - t) * 8 + 1;
      c.fillRect(-w / 2, -w / 2, w, w);
      c.restore();
    }
  }
  const flashMask = document.createElement("canvas");
  flashMask.width = 120;
  flashMask.height = 96;
  function flash(
    body: Phaser.GameObjects.Container,
    color: string,
    alpha: number,
  ) {
    const sprite = body.list[1] as Phaser.GameObjects.Image;
    const img = sprite.texture.getSourceImage() as HTMLCanvasElement;
    const mask = flashMask;
    const m = mask.getContext("2d")!;
    m.globalCompositeOperation = "copy";
    m.drawImage(img, 0, 0, mask.width, mask.height);
    m.globalCompositeOperation = "source-in";
    m.fillStyle = color;
    m.fillRect(0, 0, 120, 96);
    c.save();
    c.globalAlpha = alpha;
    c.translate(body.x, body.y);
    c.scale(body.scaleX, body.scaleY);
    c.translate(sprite.x, sprite.y);
    c.rotate(sprite.rotation);
    if (sprite.flipX) c.scale(-1, 1);
    c.drawImage(
      mask,
      -sprite.displayWidth / 2,
      -sprite.displayHeight,
      sprite.displayWidth,
      sprite.displayHeight,
    );
    c.restore();
  }
  async function play(batch: Cue[]) {
    const { actor, skill } = batch[0];
    const source = figures.get(actor)!.body;
    const sx = source.x,
      sy = source.y;
    const targets = batch.map((e) => {
      const view = figures.get(e.target)!;
      return {
        ...view,
        e,
        x: view.body.x,
        y: view.body.y,
        old: Number(view.value.text.split("/")[0]),
      };
    });
    const main = targets[0],
      dir = sx > main.x ? -1 : 1;
    const poison = ["蚀骨毒", "中毒"].includes(skill),
      capture = skill === "捕捉",
      level = skill === "升级";
    const spell = ["火球", "雷击", "雪落", "慈航掌"].includes(skill);
    const melee =
      !spell &&
      !poison &&
      batch[0].amount !== undefined &&
      batch[0].amount <= 0 &&
      actor !== batch[0].target &&
      skill !== "普渡" &&
      skill !== "回血";
    const combo = skill === "血怒连斩" || skill === "连击";
    const color: Record<string, string> = {
      火球: "#ff5718",
      雷击: "#ffe942",
      雪落: "#64eaff",
      慈航掌: "#ffd363",
      影袭: "#d77cff",
      裂岳斩: "#ff9b37",
      血怒连斩: "#ff5545",
      破军: "#ffaa28",
      猛扑: "#ff803c",
      连击: "#65ffdb",
    };
    const col = color[skill] || "#6edfff";
    if (!muted && window.AudioContext) {
      try {
        audio ??= new AudioContext();
        void audio.resume().catch(() => {});
      } catch {
        muted = true;
        mute.setText("开启音效");
      }
    }
    if (level)
      [523, 659, 784, 1046].forEach((n, i) =>
        tone(n, n * 1.02, 0.45, "sine", i * 0.1),
      );
    else if (melee) tone(980, 70, 0.24, "triangle", 0.1);
    else tone(310, 940, 0.36, "sine");
    let hit = false;
    const duration = level ? 1200 : capture ? 1220 : combo ? 670 : 1040;
    await new Promise<void>((resolve) => {
      const frame = { t: 0 };
      scene.tweens.add({
        targets: frame,
        t: 1,
        duration,
        ease: "Linear",
        onComplete: () => resolve(),
        onUpdate: () => {
          const t = frame.t,
            q = clamp((t - 0.37) / 0.55),
            pulse = Math.sin(Math.PI * t);
          c.clearRect(0, 0, 1280, 720);
          if (q && !hit) {
            hit = true;
            if (melee || spell) tone(174, 32, 0.19, "triangle");
            if (capture)
              tone(main.e.hp ? 360 : 620, main.e.hp ? 80 : 1400, 0.4);
          }
          if (melee) {
            const jump = Math.min(clamp(t / 0.33), clamp((0.96 - t) / 0.29));
            const j = 1 - (1 - jump) ** 2;
            source.x = sx + (main.x - dir * 88 - sx) * j;
            source.y = sy + (main.y - sy) * j - 58 * Math.sin(jump * Math.PI);
            source.angle = dir * 12 * Math.sin(t * Math.PI * 2);
          } else if (actor !== batch[0].target) source.y = sy - 14 * pulse;
          for (const { e, x, y, body, bar, value, old } of targets) {
            const death = !e.hp && skill !== "升级",
              d = clamp((t - 0.63) / 0.32);
            const loss =
              e.amount !== undefined &&
              e.amount <= 0 &&
              actor !== e.target &&
              skill !== "回血" &&
              skill !== "普渡";
            if (loss && q) {
              body.x =
                x +
                dir *
                  (26 * Math.sin(q * Math.PI) + Math.sin(q * 48) * 9 * (1 - q));
              body.y = y - 9 * Math.sin(q * Math.PI);
              if (q < 0.36)
                flash(body, "white", Math.sin((q / 0.36) * Math.PI));
            }
            if (death) {
              body.alpha = 1 - d;
              body.angle = dir * 82 * d;
              if (capture) body.setScale(1.2 * (1 - d));
            }
            if (skill === "渡厄") body.alpha = clamp(t * 2);
            if (poison) flash(body, "#41f45f", pulse * 0.68);
            c.save();
            c.translate(x, y - 52);
            c.globalAlpha = Math.min(1, t * 9, (1 - t) * 7);
            if (capture) {
              const radius = e.hp
                ? 105 - 76 * Math.sin(Math.PI * t)
                : 100 * (1 - clamp(t * 1.55));
              for (let j = -1; j <= 1; j++)
                ring(
                  0,
                  j * 23,
                  radius,
                  10 + radius * 0.21,
                  j ? "#ffc737" : "#fff7ac",
                  4,
                );
              if (t > 0.55) {
                sparks((t - 0.55) / 0.45, e.hp ? "#ff6761" : "#ffd325");
                if (e.hp) body.x = x + Math.sin(t * 80) * 9;
                else burst(0, 0, 83 * pulse, "#ffce26");
              }
            } else if (
              level ||
              skill === "回血" ||
              skill === "渡厄" ||
              skill === "普渡" ||
              skill === "回春诀" ||
              skill === "甘露" ||
              skill === "道具" ||
              skill === "净心"
            ) {
              const green = level
                ? "#ffce26"
                : skill === "净心"
                  ? "#5ff7fc"
                  : "#51ff8b";
              c.fillStyle = green + "99";
              for (let k = -4; k <= 4; k++) {
                const h = 75 + ((k * k * 32 + t * 190) % 180);
                c.fillRect(k * 12, 55 - h, 6, h);
              }
              ring(0, 50, 66 * pulse, 16 * pulse, green);
              sparks(t, green, true);
              if (!level) words(25, -75 * t, "+", 46, "#bbffac");
            } else if (poison) {
              for (let j = 0; j < 15; j++) {
                const a = Math.sin(j * 9 + t * 4) * 49,
                  v = 50 - ((j * 15 + t * 174) % 155);
                c.fillStyle = "#9626cd70";
                c.beginPath();
                c.arc(a, v, 5 + (j % 6) * 2, 0, tau);
                c.fill();
                ring(a, v, 5 + (j % 6) * 2, 5 + (j % 6) * 2, "#d896ff", 1.5);
              }
            } else if (["防御", "凝霜盾", "挑衅", "嘲讽"].includes(skill)) {
              const hue =
                skill === "嘲讽" || skill === "挑衅" ? "#ff783b" : "#57eaff";
              c.fillStyle = hue + "42";
              c.beginPath();
              c.arc(0, 0, 61, 0, tau);
              c.fill();
              ring(0, 0, 61, 61, hue, 4);
              ring(0, 0, 55, 55, "#ffffca", 1);
              for (let j = 0; j < 6; j++)
                burst(
                  58 * Math.cos(t * 4 + (j * tau) / 6),
                  58 * Math.sin(t * 4 + (j * tau) / 6),
                  16,
                  hue,
                );
            } else if (skill === "缚足" || skill === "封脉") {
              c.translate(0, -150 * (1 - clamp(t * 2.5)));
              const ice = skill === "缚足";
              ring(0, 0, 62, 62, ice ? "#78edff" : "#ff6ac6", 5);
              words(0, 22, ice ? "霜" : "封", 62, ice ? "#bafaff" : "#ff8fc4");
              sparks(t, ice ? "#62e0ff" : "#ff96e1");
            } else if (skill === "逃跑") {
              sparks(t, "#fff1c4", true);
            } else {
              if (skill === "火球" || skill === "慈航掌") {
                const u = clamp(t / 0.4);
                for (let j = 9; j >= 0; j--) {
                  const k = clamp(u - j * 0.012);
                  burst(
                    (sx - x) * (1 - k),
                    (sy - y) * (1 - k) - 110 * Math.sin(k * Math.PI),
                    48 - j * 4,
                    col,
                  );
                }
              } else if (skill === "雷击") {
                for (const w of [16, 6, 2]) {
                  c.strokeStyle =
                    w === 2 ? "white" : w === 6 ? "#fff055" : "#ad6cff88";
                  c.lineWidth = w;
                  c.beginPath();
                  c.moveTo(0, 0);
                  for (let j = 1; j < 16; j++)
                    c.lineTo(
                      (j % 2 ? 1 : -1) *
                        Math.sin(j * 14 + Math.floor(t * 15)) *
                        46,
                      -j * 30,
                    );
                  c.stroke();
                }
              } else if (skill === "雪落") {
                for (let j = 0; j < 11; j++)
                  words(
                    Math.sin(j * 4) * 89,
                    ((t * 300 + j * 60) % 260) - 190,
                    "❄",
                    24 + j,
                    "#bbfaff",
                  );
              } else {
                const u = clamp((t - 0.21) / 0.53);
                c.save();
                c.scale(dir, 1);
                c.rotate(-1.34 + u * 2.12);
                for (const z of actor.id >= 0 ? [-21, 0, 21] : [0]) {
                  c.save();
                  c.translate(0, z);
                  c.fillStyle = col;
                  c.fill(
                    new Path2D("M-125 69 Q16 -163 127 -20 Q33 -85 -125 69"),
                  );
                  c.fillStyle = "#fffde2";
                  c.fill(
                    new Path2D("M-115 57 Q12 -138 128 -19 Q26 -106 -115 57"),
                  );
                  c.restore();
                }
                c.restore();
              }
              if (skill === "裂岳斩" || skill === "破军") {
                c.strokeStyle = col;
                c.lineWidth = 4;
                c.beginPath();
                for (let k = 0; k < 6; k++) {
                  const a = (k * tau) / 6;
                  c.moveTo(0, 30);
                  for (let i = 1; i < 5; i++)
                    c.lineTo(
                      Math.cos(a + (i % 2) * 0.26) * i * 29 * q,
                      30 + Math.sin(a) * i * 10 * q,
                    );
                }
                c.stroke();
              }
              if (skill === "影袭")
                for (let k = 0; k < 4; k++)
                  ring(
                    0,
                    0,
                    35 + k * 20 * pulse,
                    9 + k * 16 * pulse,
                    "#c889ff",
                    2,
                  );
              if (q) {
                burst(
                  0,
                  0,
                  Math.max(1, (spell ? 125 : 85) * Math.sin(Math.PI * q)),
                  col,
                );
                sparks(q, col);
              }
            }
            c.restore();
            if (q && skill !== "升级") {
              const hp = Math.round(old + (e.hp - old) * clamp(q * 1.8));
              bar.width = (158 * hp) / e.target.max;
              value.setText(hp + "/" + e.target.max);
              if (e.amount !== undefined) {
                const plus =
                  e.amount > 0 ||
                  ["甘露", "回春诀", "普渡", "道具", "回血", "渡厄"].includes(
                    skill,
                  );
                c.save();
                c.globalAlpha = clamp((1 - t) * 6);
                words(
                  x + (x > 640 ? -105 : 105),
                  Math.max(111, y - 80 - 59 * Math.sin(q * 2.4)),
                  (e.crit ? "暴击 " : "") +
                    (plus ? "+" : "−") +
                    Math.abs(e.amount),
                  e.crit ? 52 : 37,
                  plus ? "#83ff86" : e.crit ? "#ff4236" : "#fff1a6",
                );
                c.restore();
              }
            }
          }
          c.save();
          c.globalAlpha = Math.min(1, t * 8, (1 - t) * 6);
          c.fillStyle = "#2c1822";
          c.fillRect(510, 76, 260, 64);
          c.fillStyle = "#ffc648";
          c.fillRect(510, 76, 260, 3);
          c.fillRect(510, 137, 260, 3);
          words(640, 123, skill, 40, "#ffe67c");
          c.restore();
        },
      });
    });
    c.clearRect(0, 0, 1280, 720);
    source.setPosition(sx, sy).setAngle(0);
    for (const t of targets) {
      t.body.setPosition(t.x, t.y).setAngle(0);
      if (t.e.hp) t.body.setAlpha(1);
    }
    await new Promise<void>((resolve) =>
      scene.time.delayedCall(130, () => resolve()),
    );
  }
  return play;
}
