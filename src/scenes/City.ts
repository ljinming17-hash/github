import Phaser from "phaser";
import { Base, key, read } from "../ui";
import schools from "../data/schools.json";
import npcs from "../data/npcs.json";
import { town, W, H } from "../map";
export default class City extends Base {
  constructor() {
    super("City");
  }
  tick = () => {};
  update() {
    this.tick();
  }
  create() {
    const p = read()!,
      s = schools[p.id],
      walls = town(this);
    const hero = this.person(p.x, p.y, s.color, p.id);
    const name = this.label(
      p.x,
      p.y - 86,
      p.name + " Lv." + p.level,
      24,
      "#51ff37",
    );
    this.physics.world.setBounds(40, 150, W - 80, H - 260);
    const actor = this.physics.add
      .image(p.x, p.y, "__WHITE")
      .setVisible(false)
      .setCollideWorldBounds(true);
    actor.body!.setSize(26, 18);
    this.physics.add.collider(actor, walls);
    this.cameras.main.setBounds(0, 0, W, H).startFollow(actor, true);
    const keys = this.input.keyboard!.addKeys(
      "UP,DOWN,LEFT,RIGHT,W,A,S,D,E",
    ) as Record<string, Phaser.Input.Keyboard.Key>;
    let target: Phaser.Math.Vector2 | null = null;
    const hud = this.add.container(0, 0).setScrollFactor(0).setDepth(5000);
    const box = (
      x: number,
      y: number,
      w: number,
      h: number,
      col: number,
      border = 0,
    ) => {
      const b = this.add
        .rectangle(x, y, w, h, col)
        .setStrokeStyle(border, 0xffdc7b);
      hud.add(b);
      return b;
    };
    const text = (x: number, y: number, t: string, size = 22) =>
      hud.add(this.label(x, y, t, size));
    box(177, 65, 348, 124, 0x163e46, 3);
    hud.add(this.add.circle(59, 61, 49, 0x87c3bf).setStrokeStyle(4, 0xffda65));
    hud.add(this.person(59, 102, s.color, p.id).setScale(1.28));
    text(222, 21, s.name + " Lv." + p.level + "  金币120", 20);
    [0xe63931, 0x2379fa, 0xffca39].forEach((color, i) => {
      const y = 49 + 29 * i;
      box(226, y, 217, 23, 0x0e2025);
      if (i < 2) box(226, y, 212, 19, color);
      text(226, y, [s.hp + "/" + s.hp, "100/100", "0/100"][i], 17);
    });
    hud.add(this.add.image(638, 96, "town").setDisplaySize(150, 132));
    hud.add(
      this.add.rectangle(638, 82, 154, 160, 0, 0).setStrokeStyle(4, 0xffda75),
    );
    box(638, 18, 150, 28, 0x123d43);
    text(638, 17, "长安");
    const dot = this.add.circle(0, 0, 7, 0xfffa00).setStrokeStyle(2, 0xb93400);
    hud.add(dot);
    const bubble = this.label(360, 300, "", 24)
      .setBackgroundColor("#163e46")
      .setPadding(14, 10)
      .setVisible(false);
    hud.add(bubble);
    let active: (typeof npcs)[number] | null = null;
    const talk = (n: (typeof npcs)[number]) => {
      target = null;
      active = n;
      bubble.setText(n.name + "  " + n.line).setVisible(true);
    };
    npcs.forEach((n, i) => {
      this.person(
        n.x,
        n.y,
        ["#ff7841", "#629aff", "#ffcf32", "#ef63ad", "#ba89ff"][i],
        i,
      );
      this.label(n.x, n.y - 86, n.name + " Lv." + n.level, 23, "#54ff36");
      this.add
        .zone(n.x, n.y - 48, 118, 112)
        .setInteractive({ useHandCursor: true })
        .on("pointerdown", () => talk(n));
    });
    box(360, 1233, 720, 94, 0x11333a);
    for (let i = 0; i <= 9; i++) {
      const x = 42 + 71 * i;
      box(x, 1233, 66, 82, 0x28646a, 3)
        .setInteractive()
        .on("pointerdown", () => {
          active = null;
          bubble.setPosition(360, 1135).setText("暂未开放").setVisible(true);
          this.time.delayedCall(900, () => {
            if (!active) bubble.setVisible(false);
          });
        });
      if (!i) {
        text(x, 1233, "菜单", 24);
        continue;
      }
      const icon = ["", "⚔", "盾", "袋", "卷", "✦", "药", "信", "友", "图"][i];
      hud.add(
        this.label(x, 1221, icon, 32, ["#ffdb52", "#ff9370", "#a9ff88"][i % 3]),
      );
      text(x, 1255, String(i), 21);
    }
    this.input.on(
      "pointerdown",
      (ptr: Phaser.Input.Pointer, hits: unknown[]) => {
        if (!hits.length && ptr.y > 160 && ptr.y < 1186) {
          stalled = 0;
          target = this.cameras.main.getWorldPoint(ptr.x, ptr.y);
          bubble.setVisible(false);
        }
      },
    );
    const save = () => localStorage.setItem(key, JSON.stringify(p));
    save();
    window.addEventListener("pagehide", save);
    this.events.once("shutdown", () =>
      window.removeEventListener("pagehide", save),
    );
    let stalled = 0;
    let dir = "down",
      dirty = false,
      last = 0;
    this.tick = () => {
      const { x, y } = actor;
      if (Phaser.Input.Keyboard.JustDown(keys.E)) {
        const n = npcs.find((n) => Math.hypot(n.x - x, n.y - y) < 145);
        if (bubble.visible) bubble.setVisible(false);
        else if (n) talk(n);
      }
      const down = (a: string, b: string) =>
        Number(keys[a].isDown || keys[b].isDown);
      const v = new Phaser.Math.Vector2(
        down("RIGHT", "D") - down("LEFT", "A"),
        down("DOWN", "S") - down("UP", "W"),
      );
      if (v.length()) {
        target = null;
        bubble.setVisible(false);
      }
      if (target) {
        v.set(target.x - x, target.y - y);
        stalled = x === p.x && y === p.y ? stalled + 1 : 0;
        if (v.length() < 6 || stalled > 8) {
          target = null;
          v.set(0, 0);
        }
      }
      if (v.length())
        dir =
          Math.abs(v.x) > Math.abs(v.y)
            ? v.x > 0
              ? "right"
              : "left"
            : v.y > 0
              ? "down"
              : "up";
      v.normalize().scale(260);
      actor.setVelocity(v.x, v.y);
      const moving = p.x !== x || p.y !== y;
      hero.pose(
        dir,
        moving ? [0, 1, 0, -1][Math.floor(this.time.now / 105) % 4] : 0,
      );
      hero.setPosition(x, y).setDepth(y);
      name.setPosition(x, y - 86).setDepth(y + 1);
      dot.setPosition(563 + (x / W) * 150, 32 + (y / H) * 128);
      if (active) {
        const cam = this.cameras.main;
        bubble.setPosition(
          Phaser.Math.Clamp(
            active.x - cam.scrollX,
            bubble.width / 2 + 6,
            714 - bubble.width / 2,
          ),
          Math.max(195, active.y - cam.scrollY - 140),
        );
      }
      p.x = x;
      p.y = y;
      dirty ||= moving;
      if (dirty && (!moving || this.time.now - last > 240)) {
        save();
        dirty = false;
        last = this.time.now;
      }
    };
  }
}
