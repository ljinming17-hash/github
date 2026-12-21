import skills from "../data/skills.json";
import { patrols } from "../patrols";
import type { Encounter } from "../game";
import { stats, unit } from "../game";
import beasts from "../data/beasts.json";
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
      p.y - 93,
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
    const follow = () =>
      this.cameras.main.setScroll(
        Phaser.Math.Clamp(actor.x - 640, 0, W - 1280),
        Phaser.Math.Clamp(actor.y - 392, 0, H - 720),
      );
    follow();
    const keys = this.input.keyboard!.addKeys(
      "UP,DOWN,LEFT,RIGHT,W,A,S,D,E",
    ) as Record<string, Phaser.Input.Keyboard.Key>;
    let target: Phaser.Math.Vector2 | null = null;
    const hud = {
      add: (
        o:
          | Phaser.GameObjects.Sprite
          | Phaser.GameObjects.Container
          | Phaser.GameObjects.Image
          | Phaser.GameObjects.Shape
          | Phaser.GameObjects.Text,
      ) => o.setScrollFactor(0).setDepth(5000),
    };
    const info = stats(p);
    const box = (x: number, y: number, w: number, h: number, c = 0x352014) => {
      const r = this.add.rectangle(x, y, w, h, c).setStrokeStyle(2, 0xffdb73);
      hud.add(r);
      return r;
    };
    const text = (x: number, y: number, t: string, n = 19) => {
      const l = this.label(x, y, t, n);
      hud.add(l);
      return l;
    };
    box(167, 60, 326, 112, 0x744522);
    box(167, 60, 318, 104);
    hud.add(this.add.circle(56, 60, 44, 0x472924).setStrokeStyle(3, 0xffdf77));
    hud.add(this.person(56, 95, s.color, p.id));
    text(211, 23, s.name + " Lv." + p.level + "  金币 " + p.gold);
    [0xe5362b, 0x227ded, 0x8acc23].forEach((c, i) => {
      const y = 47 + i * 24;
      box(212, y, 204, 21, 0x1b1514);
      hud.add(
        this.add
          .rectangle(
            112,
            y,
            200 * (i === 2 ? p.xp / (p.level * 100) : 1),
            17,
            c,
          )
          .setOrigin(0, 0.5),
      );
      hud.add(
        this.add
          .rectangle(
            112,
            y - 6,
            200 * (i === 2 ? p.xp / (p.level * 100) : 1),
            3,
            [0xff987c, 0x80eaff, 0xc2ff59][i],
          )
          .setOrigin(0, 0.5),
      );
      text(
        212,
        y,
        [
          "气血 " + info.max + "/" + info.max,
          "法力 " + info.mp + "/" + info.mp,
          "经验 " + p.xp + "/" + p.level * 100,
        ][i],
        16,
      );
    });
    box(1174, 66, 198, 120);
    hud.add(this.add.image(1174, 84, "overview").setDisplaySize(192, 78));
    const place = text(1174, 25, "长安");
    const dot = this.add.circle(0, 0, 6, 0xfffc14).setStrokeStyle(2, 0xc34215);
    hud.add(dot);
    const bubble = text(640, 165, "", 22)
      .setBackgroundColor("#123c38")
      .setPadding(14, 10)
      .setVisible(false);
    let modal = false;
    const start = (encounter: Encounter) => {
      if (modal || actor.x < 1450) return;
      modal = true;
      p.x = actor.x;
      p.y = actor.y;
      save();
      this.scene.start("Battle", { encounter });
    };
    const talk = (n: (typeof npcs)[number]) => {
      target = null;
      bubble.setText(n.name + " · " + n.line).setVisible(true);
    };

    npcs.forEach((n, i) => {
      this.person(
        n.x,
        n.y,
        ["#ff7841", "#629aff", "#ffcf32", "#ef63ad", "#ba89ff"][i],
        i,
      ).setDepth(n.y);
      this.label(
        n.x,
        n.y - 91,
        n.name + " Lv." + n.level,
        21,
        "#58ff42",
      ).setDepth(n.y + 0.1);
      this.add
        .zone(n.x, n.y - 48, 118, 112)
        .setInteractive({ useHandCursor: true })
        .on("pointerdown", () => talk(n));
    });
    const checkContact = patrols(this, p, actor, start);
    const panel = (pets: boolean, page = 0) => {
      modal = true;
      actor.setVelocity(0, 0);
      target = null;
      bubble.setVisible(false);
      const nodes: Phaser.GameObjects.GameObject[] = [];
      const layer = {
        add: (o: Parameters<typeof hud.add>[0]) =>
          nodes.push(o.setScrollFactor(0).setDepth(6000)),
        destroy: () => nodes.forEach((n) => n.destroy()),
      };
      layer.add(
        this.add
          .rectangle(640, 360, 1280, 720, 0x102323, 0.42)
          .setInteractive(),
      );
      layer.add(
        this.add
          .rectangle(640, 360, 690, 490, 0x41271b)
          .setStrokeStyle(4, 0xfada78),
      );
      const btn = (
        x: number,
        y: number,
        t: string,
        fn: () => void,
        w = 140,
      ) => {
        layer.add(
          this.add
            .rectangle(x, y, w, 48, 0x8c4b23)
            .setStrokeStyle(2, 0xffdf81)
            .setInteractive({ useHandCursor: true })
            .on("pointerdown", fn),
        );
        layer.add(this.label(x, y, t, 22));
      };
      const redraw = () => {
        save();
        layer.destroy();
        panel(pets, page);
      };
      btn(
        885,
        159,
        "关闭",
        () => {
          layer.destroy();
          modal = false;
          save();
          this.scene.restart();
        },
        100,
      );
      layer.add(
        this.label(
          590,
          160,
          pets ? "宠物栏 · 选择出战" : "属性 · 可用点数 " + p.points,
        ),
      );
      if (pets) {
        p.pets.slice(page * 4, page * 4 + 4).forEach((a, j) => {
          const k = page * 4 + j,
            y = 240 + j * 82,
            u = unit(a.id, a.level);
          layer.add(this.beast(360, y + 24, a.id));
          layer.add(
            this.label(
              605,
              y,
              u.name +
                " Lv." +
                a.level +
                "  " +
                beasts[a.id].skill +
                "  气血 " +
                a.hp +
                "/" +
                u.max +
                "\n经验 " +
                a.xp +
                "/" +
                a.level * 80 +
                "  攻 " +
                u.atk +
                "  防 " +
                u.def +
                "  速 " +
                u.speed,
              18,
            ),
          );
          btn(
            884,
            y,
            p.active === k ? "出战中" : "出战",
            () => {
              p.active = k;
              redraw();
            },
            110,
          );
        });
        if (page)
          btn(495, 555, "上一页", () => {
            page--;
            redraw();
          });
        if (p.pets.length > (page + 1) * 4)
          btn(780, 555, "下一页", () => {
            page++;
            redraw();
          });
      } else {
        const u = stats(p);
        ["力量", "体质", "灵性", "敏捷"].forEach((n, i) => {
          const y = 250 + i * 87;
          layer.add(
            this.label(
              561,
              y,
              n +
                "  " +
                p.stats[i] +
                "     " +
                [
                  "攻击 " + u.atk,
                  "气血 " + u.max,
                  "法力 " + u.mp + " 法术 +" + u.magic,
                  "速度 " + u.speed,
                ][i],
            ),
          );
          btn(
            860,
            y,
            "+ 1",
            () => {
              if (p.points) {
                p.points--;
                p.stats[i]++;
                redraw();
              }
            },
            105,
          );
        });
      }
    };
    ["宠", "属", "路"].forEach((n, i) => {
      const y = 175 + i * 64;
      box(1239, y, 56, 61)
        .setInteractive({ useHandCursor: true })
        .on("pointerdown", () => {
          if (i < 2) panel(i === 0);
          else {
            const hint = text(640, 92, "沿石路向东 → 城外草原 → 城外山道");
            this.time.delayedCall(3000, () => hint.destroy());
          }
        });
      hud.add(this.icon(1239, y - 9, 4 + i));
      text(
        1239,
        y + 20,
        ["宠物", "属性", "指路"][i] + (i === 1 && p.points ? "!" : ""),
        17,
      );
    });

    const inspect = (i: number) => {
      const skill = skills[p.id][i];
      const hint = text(
        640,
        597,
        skill.name +
          " · " +
          (skill.cd ? "冷却 " + skill.cd + " 回合" : "无冷却"),
        20,
      )
        .setBackgroundColor("#291810")
        .setPadding(10, 5);
      this.time.delayedCall(1550, () => hint.destroy());
    };
    box(640, 681, 342, 74, 0x724322);
    skills[p.id].forEach((skill, i) => {
      const x = 517 + i * 82;
      box(x, 681, 78, 68);
      hud.add(
        this.icon(x, 671, i)
          .setInteractive({ useHandCursor: true })
          .on("pointerdown", () => inspect(i)),
      );
      text(x, 704, skill.name, 16);
      text(x - 28, 659, String(i + 1), 15);
    });
    [4, 5].forEach((v, i) =>
      hud.add(
        this.icon(1130 + 95 * i, 657, v, true)
          .setInteractive({ useHandCursor: true })
          .on("pointerdown", () => panel(i === 0)),
      ),
    );
    const pet = p.pets[p.active];
    box(131, 680, 234, 54);
    text(131, 680, "出战 · " + beasts[pet.id].name + " Lv." + pet.level);

    const save = () => localStorage.setItem(key, JSON.stringify(p));
    save();
    window.addEventListener("pagehide", save);
    this.events.once("shutdown", () =>
      window.removeEventListener("pagehide", save),
    );
    this.input.on(
      "pointerdown",
      (ptr: Phaser.Input.Pointer, hits: unknown[]) => {
        if (!modal && !hits.length) {
          stalled = 0;
          target = this.cameras.main.getWorldPoint(ptr.x, ptr.y);
          bubble.setVisible(false);
        }
      },
    );

    let stalled = 0;
    let dir = "down",
      dirty = false,
      last = 0;
    this.tick = () => {
      if (modal) return;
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
      follow();
      hero.setPosition(x, y).setDepth(y);
      name.setPosition(x, y - 93).setDepth(y + 1);
      dot.setPosition(1078 + (x / W) * 192, 45 + (y / H) * 78);
      const area = x < 1450 ? 0 : x < 2670 ? 1 : 2;
      place.setText(["长安", "城外草原", "城外山道"][area]);
      if (checkContact()) return;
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
