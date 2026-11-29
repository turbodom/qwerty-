import type { AiLevel } from "./rules";
import type { ArmyStack } from "../types";
import type { ResourceId } from "./rules";

export type MissionId = "border" | "deadlands" | "throne";

/** A campaign mission: a fixed map and seed, a difficulty, and special rules on top of the plain game. */
export interface MissionDef {
  id: MissionId;
  /** Shown as "Миссия N". */
  index: number;
  name: string;
  /** Story told before the mission. */
  intro: string;
  /** What wins the mission (the plain victory plus the day limit, if any). */
  goal: string;
  mapId: string;
  seed: number;
  aiLevel: AiLevel;
  /** The player must win by the end of this day, or the mission is lost. */
  dayLimit?: number;
  /** Added to the player's starting army. */
  bonusArmy?: ArmyStack[];
  /** Added to the player's starting gold. */
  bonusGold?: number;
  /** Added to the player's starting resources. */
  bonusRes?: Partial<Record<ResourceId, number>>;
  /** Extra gold for the AI at start (on top of its difficulty). */
  aiGold?: number;
}

export const MISSIONS: readonly MissionDef[] = [
  {
    id: "border", index: 1, name: "Пограничье",
    intro: "Некромант Моргот перешёл границу Долины. Эльмира собирает ополчение в последнем замке на юге. Если Долина падёт, Пустошь не остановить.",
    goal: "Захватите замок Моргота или разбейте его героя.",
    mapId: "valley", seed: 1101, aiLevel: "easy",
    bonusArmy: [{ unit: "archer", count: 5 }],
  },
  {
    id: "deadlands", index: 2, name: "Мёртвые земли",
    intro: "Моргот отступил в Мёртвые земли и поднимает новую армию. Времени мало: каждую неделю его войско растёт. Ударьте, пока он не набрал силу.",
    goal: "Победите не позже 60-го дня.",
    mapId: "random-m", seed: 2207, aiLevel: "normal", dayLimit: 60,
    bonusGold: 1500,
  },
  {
    id: "throne", index: 3, name: "Трон Пустоши",
    intro: "Последняя крепость Некрополя стоит на краю огромной Пустоши. Моргот собрал всё, что у него осталось, и союзники ему платят золотом. Это решающая битва.",
    goal: "Победите тяжёлого противника на большой карте не позже 90-го дня.",
    mapId: "random-l", seed: 3313, aiLevel: "hard", dayLimit: 90,
    bonusArmy: [{ unit: "griffin", count: 4 }], bonusRes: { metal: 5, crystal: 3 }, aiGold: 1500,
  },
];

export const MISSION_BY_ID: Readonly<Record<MissionId, MissionDef>> = Object.fromEntries(
  MISSIONS.map((m) => [m.id, m]),
) as Record<MissionId, MissionDef>;

export function isMissionId(x: unknown): x is MissionId {
  return typeof x === "string" && Object.prototype.hasOwnProperty.call(MISSION_BY_ID, x);
}

/** The mission after `id`, if any. */
export function nextMission(id: MissionId): MissionDef | undefined {
  const i = MISSIONS.findIndex((m) => m.id === id);
  return i >= 0 ? MISSIONS[i + 1] : undefined;
}

/** Days-left warnings are shown from this many days before the limit. */
export const DAY_LIMIT_WARN = 5;
