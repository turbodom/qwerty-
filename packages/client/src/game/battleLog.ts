/**
 * Battle log and battle report: readable lines from battle events and the losses of both sides.
 * Pure (no Phaser), so it is easy to test.
 */
import type { Battle, BattleEvent, BattleStack, Seat, UnitId } from "@korony/shared";
import { t } from "../i18n";
import { unitName } from "../i18n/catalog";

/** One log line: `good` is good news for the viewer, `bad` bad news, `info` neither. */
export interface LogLine {
  text: string;
  tone: "good" | "bad" | "info";
}

/** Losses of one unit type in a battle. */
export interface UnitLoss {
  unit: UnitId;
  lost: number;
  left: number;
}

export interface BattleReport {
  won: boolean;
  mine: UnitLoss[];
  foe: UnitLoss[];
  log: LogLine[];
}

/** At most this many lines are kept (the oldest drop off). */
export const MAX_LOG_LINES = 80;

function stackOf(b: Battle, id: number | null): BattleStack | undefined {
  return id === null ? undefined : b.stacks.find((s) => s.id === id);
}

function nameOf(b: Battle, id: number | null): string {
  const s = stackOf(b, id);
  return s ? unitName(s.unit) : "?";
}

/**
 * The log line for one event, or null for events not worth a line (moves, turns).
 * `acting` is the stack whose turn it is, `lastTarget` the stack it last hit (it is the one retaliating).
 * Call it before the event is applied to `b`.
 */
export function battleLogLine(
  b: Battle, ev: BattleEvent, side: Seat, acting: number | null, lastTarget: number | null,
): LogLine | null {
  const target = "stack" in ev ? stackOf(b, ev.stack) : undefined;
  const mineHit = target?.side === side;
  const to = "stack" in ev ? nameOf(b, ev.stack) : "";
  switch (ev.type) {
    case "damage": {
      const vars = { to, dmg: ev.amount, k: ev.killed };
      const tone = mineHit ? "bad" : "good";
      const luck = ev.lucky ? `${t("log.lucky")} ` : "";
      if (ev.source === "melee") return { text: luck + t("log.hit", { from: nameOf(b, acting), ...vars }), tone };
      if (ev.source === "shot") return { text: luck + t("log.shot", { from: nameOf(b, acting), ...vars }), tone };
      if (ev.source === "retaliation") return { text: t("log.retal", { from: nameOf(b, lastTarget), ...vars }), tone };
      if (ev.source === "splash") return { text: t("log.splash", vars), tone };
      return { text: t(ev.fire ? "log.fire" : "log.spell", vars), tone };
    }
    case "heal":
      return { text: t("log.heal", { to, n: ev.revived }), tone: mineHit ? "good" : "bad" };
    case "death":
      return { text: t("log.death", { to }), tone: mineHit ? "bad" : "good" };
    case "morale":
      return { text: t("log.morale", { to }), tone: mineHit ? "good" : "bad" };
    case "haste":
      return { text: t("log.haste", { to }), tone: mineHit ? "good" : "bad" };
    case "buff":
      if (ev.spell === "stoneskin") return { text: t("log.stoneskin", { to }), tone: mineHit ? "good" : "bad" };
      return { text: t("log.curse", { to }), tone: mineHit ? "bad" : "good" };
    case "round":
      return { text: t("log.round", { n: ev.round }), tone: "info" };
    default:
      return null;
  }
}

/** Losses of each side by unit type, from the starting and current counts of the stacks. */
export function battleLosses(b: Battle, side: Seat): { mine: UnitLoss[]; foe: UnitLoss[] } {
  const sum = (s: Seat): UnitLoss[] => {
    const by = new Map<UnitId, UnitLoss>();
    for (const st of b.stacks) {
      if (st.side !== s) continue;
      const e = by.get(st.unit) ?? { unit: st.unit, lost: 0, left: 0 };
      e.lost += Math.max(0, st.startCount - st.count);
      e.left += Math.max(0, st.count);
      by.set(st.unit, e);
    }
    return [...by.values()].filter((e) => e.lost > 0 || e.left > 0);
  };
  return { mine: sum(side), foe: sum(side === 0 ? 1 : 0) };
}
