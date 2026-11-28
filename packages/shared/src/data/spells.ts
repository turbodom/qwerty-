import type { BuildingId } from "./buildings";

export type SpellId = "bolt" | "heal" | "haste" | "fireball" | "stoneskin" | "curse";

export interface SpellDef { id: SpellId; name: string; target: "enemy" | "ally"; requires?: BuildingId; desc: string; /** Mana cost. */ cost: number }

export const SPELLS: Record<SpellId, SpellDef> = {
  bolt: { id: "bolt", cost: 6, name: "Молния", target: "enemy", desc: "бьёт вражеский отряд на 15 + 15 × магия урона" },
  heal: {
    id: "heal", cost: 6, name: "Лечение", target: "ally", requires: "mageGuild",
    desc: "восстанавливает 20 + 20 × магия здоровья своему отряду, поднимает павших",
  },
  haste: { id: "haste", cost: 4, name: "Ускорение", target: "ally", requires: "mageGuild", desc: "+2 к скорости своему отряду до конца раунда" },
  fireball: {
    id: "fireball", cost: 10, name: "Огненный шар", target: "enemy", requires: "mageTower",
    desc: "бьёт вражеский отряд и всех врагов рядом с ним на 10 + 10 × магия урона",
  },
  stoneskin: { id: "stoneskin", cost: 5, name: "Каменная кожа", target: "ally", requires: "mageTower", desc: "+3 к защите своему отряду до конца боя" },
  curse: { id: "curse", cost: 5, name: "Проклятие", target: "enemy", requires: "mageTower", desc: "вражеский отряд бьёт на 30% слабее до конца боя" },
};

export const SPELL_IDS = Object.keys(SPELLS) as SpellId[];

/** Bolt damage: (15 + 15 * pow) * (1 + boltX). */
export function boltDamage(pow: number, boltX: number): number {
  return (15 + 15 * pow) * (1 + boltX);
}

/** Heal amount in hit points: 20 + 20 * pow. */
export function healAmount(pow: number): number {
  return 20 + 20 * pow;
}

/** Maximum mana of a hero with `pow` power: 10 + 10 * pow. */
export function manaFor(pow: number): number {
  return 10 + 10 * Math.max(0, pow);
}

/** Mana a hero gets back each morning away from its castles (in a castle or at a well: all of it). */
export const MANA_REGEN = 0.25;

/** Adventure-map spell: back to an own castle. Needs the mage guild; uses all remaining movement. */
export const TOWN_PORTAL_COST = 15;

/** Speed bonus from haste. */
export const HASTE_BONUS = 2;

/** Fireball damage to each stack it hits: 10 + 10 * pow. */
export function fireballDamage(pow: number): number {
  return 10 + 10 * pow;
}

/** Defence bonus from stone skin. */
export const STONESKIN_DEF = 3;

/** Damage multiplier of a cursed stack. */
export const CURSE_DMG = 0.7;
