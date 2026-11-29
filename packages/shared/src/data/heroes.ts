import type { StatKey } from "./stats";

export type HeroSpecId = "archery" | "bones" | "tactics" | "sorcery" | "treasury" | "scouting" | "witch" | "guard";

/** A hero's specialty: a permanent bonus that sets it apart from the others. */
export interface HeroSpecDef {
  id: HeroSpecId;
  name: string;
  desc: string;
  /** Added to the hero's stats. */
  stats?: Partial<Record<StatKey, number>>;
  /** Gold a day while the hero is alive. */
  gold?: number;
  /** Extra share of beaten enemies raised as skeletons (on top of NECROMANCY). */
  necro?: number;
}

export const HERO_SPECS: Record<HeroSpecId, HeroSpecDef> = {
  archery: { id: "archery", name: "Командир", desc: "+10% урона всем отрядам", stats: { dmgPct: 10 } },
  bones: { id: "bones", name: "Повелитель костей", desc: "некромантия поднимает вдвое больше скелетов", necro: 0.05 },
  tactics: { id: "tactics", name: "Тактик", desc: "+1 к скорости всех отрядов", stats: { spd: 1 } },
  sorcery: { id: "sorcery", name: "Боевой маг", desc: "+1 к магии: сильнее заклинания и больше маны", stats: { pow: 1 } },
  treasury: { id: "treasury", name: "Казначей", desc: "+250 золота в день", gold: 250 },
  scouting: { id: "scouting", name: "Следопыт", desc: "+3 шага в день", stats: { move: 3 } },
  witch: { id: "witch", name: "Ведьма", desc: "+1 к магии", stats: { pow: 1 } },
  guard: { id: "guard", name: "Страж", desc: "+2 к защите", stats: { def: 2 } },
};

/** Specialty of every named hero (start heroes of the maps and the tavern heroes). */
export const HERO_SPEC_BY_NAME: Readonly<Record<string, HeroSpecId>> = {
  "Эльмира": "sorcery",
  "Моргот": "bones",
  "Ратибор": "tactics",
  "Велена": "archery",
  "Ярослав": "treasury",
  "Сайрус": "scouting",
  "Нера": "witch",
  "Кадавр": "guard",
};

/** Specialty of a hero by name, if it has one. */
export function heroSpecOf(name: string): HeroSpecDef | undefined {
  const id = HERO_SPEC_BY_NAME[name];
  return id ? HERO_SPECS[id] : undefined;
}

/** Share of the creatures killed in a won battle that a necropolis hero raises as skeletons. */
export const NECROMANCY = 0.05;

/** A skill can be learned at most this many times (levels I, II, III). */
export const MAX_SKILL_LEVEL = 3;
