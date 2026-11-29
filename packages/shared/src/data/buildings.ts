import type { ResourceId } from "./rules";

export type BuildingId = "griffinTower" | "mageGuild" | "mageTower" | "forge" | "tavern" | "warehouse" | "market" | "fort" | "citadel";

export interface BuildingDef {
  id: BuildingId;
  name: string;
  /** Gold cost. */
  cost: number;
  /** Extra resource cost (metal, crystal). */
  res?: Partial<Record<ResourceId, number>>;
  /** Building that must stand first. */
  requires?: BuildingId;
  desc: string;
}

export const BUILDINGS: Record<BuildingId, BuildingDef> = {
  griffinTower: { id: "griffinTower", name: "Грифонья башня", cost: 2000, desc: "открывает грифонов, 4 в неделю" },
  mageGuild: { id: "mageGuild", name: "Гильдия магов", cost: 1500, desc: "открывает Лечение и Ускорение" },
  mageTower: {
    id: "mageTower", name: "Башня магов", cost: 2500, res: { crystal: 5 }, requires: "mageGuild",
    desc: "открывает Огненный шар, Каменную кожу и Проклятие",
  },
  forge: { id: "forge", name: "Кузница", cost: 1000, desc: "позволяет улучшать отряды" },
  tavern: { id: "tavern", name: "Таверна", cost: 1000, res: { metal: 5 }, desc: "можно нанять второго героя" },
  warehouse: { id: "warehouse", name: "Склад", cost: 2000, res: { metal: 5 }, desc: "+2 металла и +1 кристалл в день" },
  market: { id: "market", name: "Рынок", cost: 1500, desc: "обмен золота на металл и кристаллы и обратно" },
  fort: { id: "fort", name: "Форт", cost: 2500, res: { metal: 10 }, desc: "+50% прироста войск, гарнизон растёт вдвое быстрее" },
  citadel: {
    id: "citadel", name: "Цитадель", cost: 5000, res: { metal: 10, crystal: 5 }, requires: "fort",
    desc: "ещё +50% прироста войск и +500 золота в день",
  },
};

export const BUILDING_IDS = Object.keys(BUILDINGS) as BuildingId[];

/** Market prices in gold for one unit of a resource: buying costs `buy`, selling gives `sell`. */
export const MARKET_PRICES: Record<ResourceId, { buy: number; sell: number }> = {
  metal: { buy: 250, sell: 100 },
  crystal: { buy: 500, sell: 200 },
};
