import schools from "./data/schools.json";
import beasts from "./data/beasts.json";
import moves from "./data/skills.json";
export const key = "yuyi-changan-1";
export function unit(id: number, level: number) {
  const b = beasts[id],
    n = level - 1;
  return {
    id,
    name: b.name,
    level,
    max: b.hp + n * 24,
    atk: b.atk + n * 6,
    def: b.def + n * 3,
    speed: b.speed + n * 2,
  };
}
function pet(id: number, level: number) {
  return { id, level, xp: 0, hp: unit(id, level).max };
}
export type Encounter = { slot: number; id: number; level: number };
export type SpawnState = { respawn: number; peace: number; generation: number };
export function fresh(name: string, id: number, level = 1) {
  return {
    version: 3,
    spawns: {} as Record<number, SpawnState>,
    name,
    id,
    level,
    x: 800,
    y: 1040,
    xp: 0,
    gold: 120,
    points: 0,
    stats: [0, 0, 0, 0],
    pets: [pet(0, 1)],
    active: 0,
  };
}
export type Save = ReturnType<typeof fresh>;
export function read(): Save | null {
  try {
    const p = JSON.parse(localStorage.getItem(key) || "null");
    if (!p?.name || !schools[p.id] || !Number.isInteger(p.level) || p.level < 1)
      return null;
    if (!p.version || p.version === 2) return fresh(p.name, p.id, p.level);
    if (
      p.version === 3 &&
      p.pets?.[p.active] &&
      p.stats?.length === 4 &&
      Number.isFinite(p.x + p.y)
    )
      return { ...p, spawns: p.spawns ?? {} };
  } catch {}
  return null;
}
export function stats(p: Save) {
  const s = schools[p.id],
    n = p.level - 1,
    [a, h, m, v] = p.stats;
  return {
    name: p.name,
    id: -1,
    level: p.level,
    max: s.hp + 40 * n + 25 * h,
    atk: s.atk + 4 * n + 3 * a,
    def: s.def + 3 * n,
    speed: s.speed + v * 3 + n,
    mp: 100 + m * 12,
    magic: m * 5,
  };
}
function fighter(u: ReturnType<typeof unit>) {
  return {
    ...u,
    hp: u.max,
    shield: 0,
    regen: 0,
    poison: 0,
    slow: 0,
    seal: 0,
    taunt: 0,
  };
}
export type Fighter = ReturnType<typeof fighter>;
export type Cue = {
  actor: Fighter;
  target: Fighter;
  skill: string;
  hp: number;
  amount?: number;
  crit?: boolean;
  log: string[];
};
export function fight(p: Save, foes: Encounter[]) {
  const lead = stats(p),
    hero = fighter(lead),
    companion = p.pets[p.active],
    ally = fighter(unit(companion.id, companion.level));
  ally.hp = companion.hp;
  const enemies = foes.map(({ id, level }) => fighter(unit(id, level)));
  const skills = moves[p.id],
    cd = [0, 0, 0, 0],
    log: string[] = [];
  const cues: Cue[] = [];
  let cursor = 0;
  function cue(
    actor: Fighter,
    target: Fighter,
    skill: string,
    amount?: number,
    crit = false,
  ) {
    cues.push({
      actor,
      target,
      skill,
      hp: target.hp,
      amount,
      crit,
      log: log.slice(cursor),
    });
    cursor = log.length;
  }
  const state = {
    hero,
    ally,
    enemies,
    skills,
    cd,
    log,
    mp: lead.mp,
    round: 1,
    result: "",
    potions: 3,
  };
  const live = () => enemies.filter((e) => e.hp > 0);
  const order = () =>
    [hero, ally, ...live()]
      .filter((u) => u.hp > 0)
      .sort((a, b) => b.speed / (b.slow ? 2 : 1) - a.speed / (a.slow ? 2 : 1));
  let guard = false;
  function hurt(t: Fighter, n: number) {
    const soak = Math.min(n, t.shield);
    t.shield -= soak;
    t.hp = Math.max(0, t.hp - n + soak);
    return n - soak;
  }
  function hit(
    a: Fighter,
    t: Fighter,
    mult = 1,
    skill = "攻击",
    magic = false,
  ) {
    if (!t.hp) return;
    const crit = Math.random() < (a.id === 4 ? 0.25 : 0.05);
    const n = Math.max(
      1,
      Math.round(
        ((a.atk + (magic ? lead.magic : 0)) * mult - t.def * 0.5) *
          (0.9 + Math.random() * 0.2) *
          (crit ? 1.5 : 1) *
          (guard && t === hero ? 0.5 : 1),
      ),
    );
    const damage = hurt(t, n);
    log.push(
      a.name +
        " " +
        skill +
        " → " +
        t.name +
        (crit ? " 暴击" : "") +
        " −" +
        damage,
    );
    cue(a, t, skill, -damage, crit);
  }
  function heal(t: Fighter, n: number, actor: Fighter, skill: string) {
    if (!t.hp) return;
    const val = Math.min(t.max - t.hp, Math.round(n));
    t.hp += val;
    log.push(t.name + " 气血 +" + val);
    cue(actor, t, skill, val);
  }
  const chance = (t: Fighter) => 0.24 + 0.74 * (1 - t.hp / t.max);
  function turn(cmd: string, index: number) {
    if (state.result) return;
    const skill = skills.findIndex((s) => s.name === cmd);
    if (skill >= 0 && (cd[skill] || state.mp < cost(skill))) return;
    cues.length = 0;
    guard = cmd === "防御";
    log.push("第 " + state.round + " 回合 · " + cmd);
    const lineup = order();
    const tauntUntil = (u: Fighter) =>
      state.round +
      Number(
        !lineup.slice(lineup.indexOf(u) + 1).some((e) => enemies.includes(e)),
      );
    for (const a of lineup) {
      if (!hero.hp || !live().length) break;
      if (!a.hp) continue;
      const t = enemies[index]?.hp ? enemies[index] : live()[0];
      if (a === hero) {
        if (skill >= 0) {
          cd[skill] = skills[skill].cd + 1;
          state.mp -= cost(skill);
        }
        const before = cues.length;
        switch (cmd) {
          case "逃跑":
            state.result = "已撤离";
            break;
          case "防御":
            break;
          case "道具":
            if (state.potions) {
              state.potions--;
              heal(hero, hero.max * 0.35, hero, cmd);
              state.mp = Math.min(lead.mp, state.mp + 40);
            }
            break;
          case "捕捉":
            if (t.id >= 5) log.push(t.name + "无法收服");
            else if (Math.random() < chance(t)) {
              p.pets.push(pet(t.id, t.level));
              t.hp = 0;
              log.push("收服了 " + t.name);
            } else log.push("捕捉失败，" + t.name + "挣脱了！");
            break;
          case "凝霜盾":
            hero.shield = hero.atk * 3;
            break;
          case "回春诀":
            hero.regen = 3;
            break;
          case "净心":
            hero.poison = ally.poison = 0;
            break;
          case "血怒连斩":
            hero.hp = Math.max(1, hero.hp - Math.ceil(hero.max * 0.1));
            for (let i = 0; i < 3; i++) hit(hero, t, 1, cmd);
            break;
          case "挑衅":
            hero.taunt = tauntUntil(hero);
            break;
          case "破军":
            [t, ...live().filter((u) => u !== t)]
              .slice(0, 2)
              .forEach((u) => hit(hero, u, 1.35, cmd));
            break;
          case "甘露":
            heal(hero, hero.atk * 1.8, hero, cmd);
            break;
          case "普渡":
            for (const u of [hero, ally]) heal(u, hero.atk * 1.4, hero, cmd);
            break;
          case "渡厄":
            if (!ally.hp) {
              ally.hp = Math.ceil(ally.max / 2);
              log.push(ally.name + "复活");
            }
            break;
          case "蚀骨毒":
            t.poison = 3;
            break;
          case "缚足":
            t.slow = 3;
            break;
          case "封脉":
            t.seal = 1;
            break;
          default:
            hit(
              hero,
              t,
              skill === 0 ? 1.45 : 1,
              cmd,
              skill === 0 && p.id !== 1,
            );
        }
        if (cues.length === before)
          cue(
            hero,
            ["捕捉", "缚足", "封脉", "蚀骨毒"].includes(cmd)
              ? t
              : cmd === "渡厄"
                ? ally
                : hero,
            cmd,
            cmd === "渡厄" ? ally.hp : undefined,
          );
        if (state.result) break;
      } else if (a === ally) {
        const move = beasts[a.id].skill;
        if (a.id === 0 && state.round % 3 === 1) {
          ally.taunt = tauntUntil(ally);
          log.push("小石灵使用嘲讽");
          cue(ally, ally, "嘲讽");
        } else if (a.id === 3 && (hero.hp < hero.max || a.hp < a.max))
          heal(hero.hp < hero.max ? hero : a, a.atk * 1.5, a, move);
        else if (a.id === 1) {
          hit(a, t, 0.8, move);
          hit(a, t, 0.8, move);
        } else
          hit(
            a,
            t,
            a.id >= 2 && a.id !== 3 ? 1.35 : 1,
            a.id === 0 || a.id === 3 ? "攻击" : move,
          );
      } else {
        const victim =
          hero.taunt || !ally.hp
            ? hero
            : ally.taunt || Math.random() < 0.35
              ? ally
              : hero;
        const special = !a.seal && state.round % 2 === 1;
        if (a.seal) {
          a.seal--;
          log.push(a.name + "被封脉");
        }
        hit(a, victim, special ? 1.35 : 1, special ? "猛扑" : "攻击");
        if (special && a.id >= 2) victim.poison = 3;
      }
    }
    if (!state.result) {
      for (const u of [hero, ally, ...enemies]) {
        if (u.hp && u.poison) {
          const old = u.hp;
          u.poison--;
          log.push(
            u.name +
              " 中毒 −" +
              hurt(
                u,
                u === hero || u === ally
                  ? 15
                  : Math.round((hero.atk + lead.magic) * 0.65),
              ),
          );
          cue(u, u, "中毒", u.hp - old);
        }
        if (u.regen) {
          u.regen--;
          heal(u, hero.atk * 0.8, u, "回春诀");
        }
        if (u.slow) u.slow--;
        if (u.taunt <= state.round) u.taunt = 0;
      }
      if (!hero.hp) state.result = "落败，返回长安";
      else if (!live().length) {
        const xp = enemies.reduce((sum, e) => sum + 95 + 5 * e.level, 0),
          gold = 25 * enemies.length;
        p.gold += gold;
        p.xp += xp;
        companion.xp += xp;
        state.result = "胜利！经验 +" + xp + "  金币 +" + gold;
        while (p.xp >= 100 * p.level) {
          p.xp -= 100 * p.level++;
          p.points += 5;
          cue(hero, hero, "升级");
          state.result += "  升级 +5点";
        }
        while (companion.xp >= 80 * companion.level) {
          companion.xp -= 80 * companion.level++;
          if (ally.hp) {
            ally.hp += 24;
            cue(ally, ally, "升级");
          }
        }
      }
    }
    if (state.result) {
      companion.hp = Math.max(1, ally.hp);
      if (!hero.hp) {
        p.x = 800;
        p.y = 1040;
      }
    }
    cd.forEach((v, i) => (cd[i] = Math.max(0, v - 1)));
    state.round++;
  }
  function cost(i: number) {
    return i ? 12 : 0;
  }
  return { cues, state, turn, order, chance, cost };
}
