import type { Base } from "./ui";
import type { Encounter, Save } from "./game";
import beasts from "./data/beasts.json";
import type Phaser from "phaser";

// Stable slot IDs keep each patrol's respawn and escape timers independent.
const routes = [
  [0, 1690, 970],
  [1, 2100, 1100],
  [2, 2460, 960],
  [3, 2860, 1100],
  [4, 3260, 965],
  [5, 3690, 1100],
  [1, 2050, 470],
  [2, 2110, 1370],
  [4, 3380, 540],
  [3, 3410, 1370],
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
    const body = scene.beast(0, 0, id);
    const label = scene.label(0, -94, b.name + " Lv." + level, 20, "#ffe15a");
    const badge = scene.monsterMark(-label.width / 2 - 17, -94);
    root.add([body, label, badge]);
    const ready = () =>
      root.visible && player.x >= 1450 && Date.now() >= (saved?.peace ?? 0);
    const click = () => {
      if (ready()) start(encounter);
    };
    root.add(
      scene.add
        .zone(0, -36, 86, 86)
        .setInteractive({ useHandCursor: true })
        .on("pointerdown", click),
    );
    label.setInteractive({ useHandCursor: true }).on("pointerdown", click);
    let separated = !saved?.peace;
    return (now: number) => {
      if (now < (saved?.respawn ?? 0)) return false;
      const phase = now / 2050 + slot * 2.35 + generation * 2;
      const dx = 44 * Math.sin(phase),
        dy = 12 * Math.sin(phase * 2);
      root.setPosition(x + dx, y + dy).setDepth(y + dy);
      body.setScale(1, 1 + 0.035 * Math.sin(now / 310 + slot));
      body.y = -Math.abs(Math.sin(now / 430 + slot)) * (id === 5 ? 10 : 4);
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
