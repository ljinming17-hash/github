import type { Base } from "./ui";
import type { Encounter, Save } from "./game";
import beasts from "./data/beasts.json";
import type Phaser from "phaser";

// Stable slot IDs keep each patrol's respawn and escape timers independent.
export const routes = [
  [0, 1690, 970],
  [1, 2100, 1100],
  [2, 2460, 960],
  [3, 2860, 1100],
  [4, 3260, 965],
  [5, 3690, 1100],
  [1, 2050, 470],
  [2, 2110, 1370],
  [4, 3380, 540],
  [3, 3320, 1370],
  [6, 3020, 955],
  [7, 1880, 945],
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
    let travel = 0;
    let separated = !saved?.peace;
    return (now: number) => {
      if (now < (saved?.respawn ?? 0)) return false;
      const phase = now / 2050 + slot * 2.35 + generation * 2;
      const t = Math.min(1, Math.max(-1, Math.sin(phase) * 1.12));
      const dx = 44 * t,
        dy = 12 * Math.sin(t * Math.PI);

      travel += Math.hypot(x + dx - root.x, y + dy - root.y);
      root.setPosition(x + dx, y + dy).setDepth(y + dy);
      body.pose(
        Math.cos(phase) > 0 ? "right" : "left",
        Math.abs(t) < 1,
        travel / 2.6,
      );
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
