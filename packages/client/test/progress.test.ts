import { describe, expect, it } from "vitest";
import { createGame, playerView } from "@korony/shared";
import type { BattleReport } from "../src/game/battleLog";
import {
  BEST_GAMES, DAILY_GOAL, dailyFor, emptyProgress, gameScore, missionOpen, normalizeProgress, recordBattle, recordGame,
} from "../src/game/progress";

const report = (won: boolean, myLoss: number, kills: number): BattleReport => ({
  won,
  mine: [{ unit: "pike", lost: myLoss, left: 10 }],
  foe: [{ unit: "skeleton", lost: kills, left: 0 }],
  log: [],
});

function view(day: number) {
  const s = createGame({
    id: "t", mapId: "valley", seed: 1,
    players: [{ id: "you", name: "Игрок", isAI: false }, { id: "ai", name: "ИИ", isAI: true }],
  });
  s.day = day;
  return playerView(s, "you");
}

describe("progress", () => {
  it("grants battle achievements once and ignores lost battles", () => {
    const p = emptyProgress("2026-11-29");
    expect(recordBattle(p, report(false, 5, 0), "2026-11-29").achievements).toEqual([]);
    const first = recordBattle(p, report(true, 0, 200), "2026-11-29").achievements;
    expect(first).toEqual(["firstBattle", "flawless", "massacre"]);
    expect(recordBattle(p, report(true, 0, 200), "2026-11-29").achievements).toEqual([]);
    expect(p.battlesWon).toBe(2);
  });

  it("completes the daily task and counts the streak over consecutive days", () => {
    const days = ["2026-11-01", "2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07"];
    const day = days.find((d) => dailyFor(d) === "win3")!;
    const p = emptyProgress(day);
    p.daily = { date: day, id: "win3", n: 0, done: false };
    for (let i = 1; i < DAILY_GOAL.win3; i++) expect(recordBattle(p, report(true, 3, 5), day).dailyDone).toBe(false);
    expect(recordBattle(p, report(true, 3, 5), day).dailyDone).toBe(true);
    expect(p.streak).toBe(1);
    expect(recordBattle(p, report(true, 3, 5), day).dailyDone).toBe(false);
  });

  it("keeps the best games sorted by score and limited", () => {
    const p = emptyProgress("2026-11-29");
    for (let i = 0; i < BEST_GAMES + 3; i++) recordGame(p, view(20 + i), i % 2 === 0, "2026-11-29");
    expect(p.best.length).toBe(BEST_GAMES);
    for (let i = 1; i < p.best.length; i++) expect(p.best[i - 1]!.score).toBeGreaterThanOrEqual(p.best[i]!.score);
    expect(p.got.firstWin).toBe("2026-11-29");
    expect(p.got.fastWin).toBe("2026-11-29");
    expect(p.got.games10).toBe("2026-11-29");
    expect(gameScore(true, 20, 5, "hard")).toBeGreaterThan(gameScore(true, 20, 5, "normal"));
  });

  it("survives broken storage and resets the task on a new day", () => {
    expect(normalizeProgress("junk", "2026-11-29").battlesWon).toBe(0);
    const old = { ...emptyProgress("2026-11-28"), battlesWon: 7 };
    const p = normalizeProgress(JSON.parse(JSON.stringify(old)), "2026-11-29");
    expect(p.battlesWon).toBe(7);
    expect(p.daily.date).toBe("2026-11-29");
  });
});

describe("campaign progress", () => {
  it("opens missions one by one and remembers won missions", () => {
    const p = emptyProgress("2026-11-29");
    expect(missionOpen(p, "border")).toBe(true);
    expect(missionOpen(p, "deadlands")).toBe(false);
    const v = view(20);
    v.state.mission = "border";
    recordGame(p, v, true, "2026-11-29");
    expect(p.missions).toEqual(["border"]);
    expect(missionOpen(p, "deadlands")).toBe(true);
    expect(missionOpen(p, "throne")).toBe(false);
    expect(normalizeProgress({ ...p, missions: ["border", "bogus"] }, "2026-11-29").missions).toEqual(["border"]);
  });
});
