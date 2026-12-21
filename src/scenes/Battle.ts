import { effects, type Figure } from "../effects";
import type { Fighter, Encounter } from "../game";
import { battlefield } from "../map";
import { Base, read, key } from "../ui";
import { fight } from "../game";
import schools from "../data/schools.json";
export default class Battle extends Base {
  constructor() {
    super("Battle");
  }
  create({ encounter }: { encounter: Encounter }) {
    const p = read()!,
      f = fight(p, [encounter]),
      { state: b } = f,
      { hero, ally, enemies } = b;
    battlefield(this);
    const figures = new Map<Fighter, Figure>();
    const play = effects(this, figures);
    this.cameras.main.setBackgroundColor(0x8bcf41);
    const layer = this.add.container();
    let index = 0,
      menu = false,
      busy = false;
    const lines: string[] = [];
    const generation = p.spawns[encounter.slot]?.generation ?? 0;
    function finish() {
      if (!b.result) return;
      const slot = encounter.slot,
        now = Date.now();
      const cleared = enemies[0].hp === 0 && hero.hp > 0;
      p.spawns[slot] = {
        generation: generation + Number(cleared),
        respawn: cleared ? now + 20000 : 0,
        peace: cleared ? 0 : now + 5000,
      };
      commit();
    }
    function commit() {
      localStorage.setItem(key, JSON.stringify(p));
    }
    let logText: Phaser.GameObjects.Text;
    const render = () => {
      layer.removeAll(true);
      figures.clear();
      const txt = (x: number, y: number, s: string, size = 21, c = "#fff5cb") =>
        layer.add(this.label(x, y, s, size, c));
      const rect = (
        x: number,
        y: number,
        w: number,
        h: number,
        c = 0x302019,
      ) => {
        const a = this.add
          .rectangle(x, y, w, h, c, 0.96)
          .setStrokeStyle(2, 0xffda70);
        layer.add(a);
        layer.add(
          this.add.rectangle(x, y, w - 6, h - 6).setStrokeStyle(2, 0xa5753b),
        );
        return a;
      };
      function btn(
        x: number,
        y: number,
        s: string,
        fn: () => void,
        on = true,
        w = 114,
      ) {
        const a = rect(x, y, w, 54, on ? 0x804820 : 0x555f65);
        if (on && !busy)
          a.setInteractive({ useHandCursor: true }).on("pointerdown", fn);
        txt(x, y, s, 22, on ? "#fff9da" : "#b8c3c7");
      }
      rect(640, 32, 1276, 60);
      txt(
        640,
        32,
        "第 " +
          Math.max(1, b.round - Number(!!b.result)) +
          " 回合    出手顺序   " +
          f
            .order()
            .map(
              (u) =>
                (u === ally ? "宠·" : "") +
                u.name +
                " " +
                Math.round(u.speed / (u.slow ? 2 : 1)),
            )
            .join("  ›  "),
        22,
      );
      if (!enemies[index]?.hp) index = enemies.findIndex((e) => e.hp);
      const target = enemies[index];
      [...enemies, hero, ally].forEach((u, i) => {
        const foe = i < enemies.length;
        if (foe && !u.hp) return;
        const x = foe ? 190 + (i % 2) * 175 : u === hero ? 1035 : 949,
          y = foe
            ? 350 + (i - (enemies.length - 1) / 2) * 144
            : u === hero
              ? 275
              : 480;
        if (i === index)
          layer.add(
            this.add
              .ellipse(x, y, 150, 42, 0xffdb40, 0.6)
              .setStrokeStyle(4, 0xfffdb5),
          );
        const sprite =
          u === hero
            ? this.person(x, y, schools[p.id].color, p.id)
            : this.beast(x, y, u.id);
        if (foe) sprite.pose("right", false, 0);
        layer.add(
          sprite.setScale(u === hero ? 1.5 : 1.2).setAlpha(u.hp ? 1 : 0),
        );
        txt(
          x,
          y - 132,
          (u === ally ? "宠·" : "") + u.name + " Lv." + u.level,
          21,
          foe ? "#ff6451" : "#7aff64",
        );
        rect(x, y + 21, 162, 23);
        const bar = this.add
          .rectangle(x - 79, y + 21, (158 * u.hp) / u.max, 18, 0xd22d29)
          .setOrigin(0, 0.5);
        const value = this.label(x, y + 20, u.hp + "/" + u.max, 17);
        layer.add([bar, value]);
        figures.set(u, { body: sprite, bar, value });
        const status = [
          u.shield ? "盾" + u.shield : "",
          u.regen ? "回春" + u.regen : "",
          u.poison ? "毒" + u.poison : "",
          u.slow ? "缓" + u.slow : "",
          u.seal ? "封" : "",
          u === hero ? "法力 " + b.mp : "",
        ].join(" ");
        txt(x, y + 48, status, 17);
        if (foe) layer.add(this.monsterMark(x - 95, y - 132));
        if (foe && !busy && !b.result)
          layer.add(
            this.add
              .zone(x, y - 40, 172, 151)
              .setInteractive({ useHandCursor: true })
              .on("pointerdown", () => {
                index = i;
                render();
              }),
          );
      });
      rect(640, 641, 1276, 154);
      logText = this.label(640, 642, lines.slice(-5).join("\n"), 20).setAlign(
        "center",
      );
      layer.add(logText);
      if (busy) return;
      if (b.result) {
        rect(640, 309, 650, 167);
        txt(640, 279, b.result, 24);
        btn(
          640,
          349,
          "返回地图",
          () => {
            finish();
            this.scene.start("City");
          },
          true,
          182,
        );
        return;
      }
      const act = async (cmd: string) => {
        if (busy) return;
        busy = true;
        menu = false;
        render();

        f.turn(cmd, index);
        const queue = f.cues.slice();
        while (queue.length) {
          const event = queue.shift()!;
          const group = [event];
          if (["破军", "普渡"].includes(event.skill))
            while (queue[0]?.skill === event.skill) group.push(queue.shift()!);
          for (const e of group) lines.push(...e.log);
          logText.setText(lines.slice(-5).join("\n"));
          await play(group);
        }
        finish();
        busy = false;
        render();
      };
      if (menu) {
        rect(640, 302, 386, 397);
        txt(640, 143, "门派技能 · 法力 " + b.mp);
        b.skills.forEach(({ name }, i) => {
          const cd = b.cd[i],
            cost = f.cost(i);
          btn(
            640,
            202 + i * 64,
            name + (cd ? "   冷却 " + cd + " 回合" : "   法力 " + cost),
            () => act(name),
            !cd && b.mp >= cost && (name !== "渡厄" || !ally.hp),
            326,
          );
        });
        btn(640, 460, "返回", () => {
          menu = false;
          render();
        });
      } else {
        txt(640, 145, "点击敌人选定目标", 19);
        txt(
          640,
          178,
          target.name +
            " · " +
            (target.id >= 5
              ? "不可捕捉"
              : "捕捉率 " + Math.round(f.chance(target) * 100) + "%"),
          22,
        );
        btn(640, 258, "攻击", () => act("攻击"));
        btn(515, 324, "道具 ×" + b.potions, () => act("道具"), !!b.potions);
        btn(640, 324, "技能", () => {
          menu = true;
          render();
        });
        btn(765, 324, "捕捉", () => act("捕捉"), target.id < 5);
        btn(640, 390, "防御", () => act("防御"));
        btn(640, 487, "逃跑", () => act("逃跑"));
      }
    };
    lines.push("点击左侧敌人选择目标。道具回复 35% 气血及 40 法力。");
    render();
  }
}
