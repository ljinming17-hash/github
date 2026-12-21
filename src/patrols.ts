import { stepsPerSecond } from "./art";
import type { Base } from "./ui";
import type { Encounter, Save } from "./game";
import beasts from "./data/beasts.json";
import type Phaser from "phaser";

// Stable slot IDs keep each patrol's respawn and escape timers independent.
export const routes = [
  [0, 1665, 858],
  [1, 2070, 1190],
  [2, 2420, 810],
  [3, 2860, 1180],
  [4, 3260, 852],
  [5, 3690, 1160],
  [1, 2060, 390],
  [2, 2370, 1380],
  [4, 3380, 540],
  [3, 3320, 1370],
  [6, 3020, 840],
  [7, 1905, 875],
];
export function patrols(
  scene: Base,
  p: Save,
  player: Phaser.Physics.Arcade.Image,
  start: (encounter: Encounter) => void,
) {
  const checks = routes.map(([id, x, y], slot) => {
    const b = beasts[id],
      saved = p.spawns[slot];
    const generation = saved?.generation ?? 0;
    const level = b.min + (generation % (b.max - b.min + 1));
    const encounter = { slot, id, level };
    const root = scene.add.container(x, y).setVisible(false);
    const body = scene.beast(0, 0, id).setScale(1.18);
    const label = scene.label(0, -135, b.name + " Lv." + level, 20, "#ff6451");
    const badge = scene.monsterMark(-label.width / 2 - 17, -135);
    root.add([body, label, badge]);
    const ready = () =>
      root.visible && player.x >= 1450 && Date.now() >= (saved?.peace ?? 0);
    const click = () => {
      if (ready()) start(encounter);
    };
    root.add(
      scene.add
        .zone(0, -50, 130, 110)
        .setInteractive({ useHandCursor: true })
        .on("pointerdown", click),
    );
    label.setInteractive({ useHandCursor: true }).on("pointerdown", click);

    let separated = !saved?.peace;
    return (now: number) => {
      if (now < (saved?.respawn ?? 0)) return false;
      const step =
        ((scene.time.now * stepsPerSecond) / 1000 + slot * 5 + generation * 3) %
        22;
      const forward = step < 11;
      const t = Math.min(1, (step % 11) / 7);
      const dx = (forward ? 1 : -1) * (t - 0.5) * 98;
      const dy = dx * 0.16;
      root.setPosition(x + dx, y + dy).setDepth(y + dy);
      body.pose(forward ? "right" : "left", t < 1);
      const gap = Math.hypot(
        (player.x - root.x) / 41,
        (player.y - root.y) / 29,
      );
      // Show respawns on schedule, but require separation before contact can trigger.
      if (!root.visible && saved?.respawn && gap <= 1.2) separated = false;
      root.setVisible(true);
      if (gap > 1.2) separated = true;
      const protectedNow = now < (saved?.peace ?? 0);
      root.alpha = protectedNow ? 0.62 : 1;
      if (gap <= 1 && separated && ready()) {
        start(encounter);
        return true;
      }
      return false;
    };
  });
  return () => {
    const now = Date.now();
    return checks.some((check) => check(now));
  };
}
