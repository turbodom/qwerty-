/**
 * The player's progress on this device: achievements, the best games table and the daily task.
 * Stored as JSON in localStorage; every function takes the progress and returns what changed, so it is easy to test.
 */
import { MISSIONS, QUESTS, isMissionId } from "@korony/shared";
import type { MissionId, PlayerView } from "@korony/shared";
import { STORAGE_KEYS, readJson, writeJson } from "../storage";
import type { BattleReport } from "./battleLog";

export type AchievementId =
  | "firstBattle" | "flawless" | "massacre" | "battles25"
  | "firstWin" | "fastWin" | "hardWin" | "games10"
  | "hero10" | "rich" | "mines" | "allQuests";

/** In display order. */
export const ACHIEVEMENT_IDS: readonly AchievementId[] = [
  "firstBattle", "flawless", "massacre", "battles25",
  "firstWin", "fastWin", "hardWin", "games10",
  "hero10", "rich", "mines", "allQuests",
];

export const FAST_WIN_DAYS = 30;
export const MASSACRE_KILLS = 150;
export const RICH_GOLD = 20000;
export const MINES_OWNED = 5;
export const HERO_LEVEL_GOAL = 10;

export type DailyId = "win3" | "flawless" | "kill300" | "winGame" | "massacre";

export const DAILY_IDS: readonly DailyId[] = ["win3", "flawless", "kill300", "winGame", "massacre"];

/** How much of each daily task is needed. */
export const DAILY_GOAL: Record<DailyId, number> = { win3: 3, flawless: 1, kill300: 300, winGame: 1, massacre: 1 };

export interface GameRecord {
  won: boolean;
  days: number;
  level: number;
  ai: string;
  map: string;
  score: number;
  /** Local date, YYYY-MM-DD. */
  date: string;
}

export interface Progress {
  v: 1;
  battlesWon: number;
  gamesWon: number;
  gamesPlayed: number;
  /** Achievement -> local date it was earned. */
  got: Partial<Record<AchievementId, string>>;
  best: GameRecord[];
  daily: { date: string; id: DailyId; n: number; done: boolean };
  /** Days in a row with the daily task done, and the last such day. */
  streak: number;
  lastDone: string;
  /** Campaign missions won. */
  missions: MissionId[];
}

/** The best games table keeps this many. */
export const BEST_GAMES = 10;

/** Local date as YYYY-MM-DD. */
export function dayKey(d: Date): string {
  const p = (n: number): string => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** The daily task of a date: the same for every player on that day. */
export function dailyFor(date: string): DailyId {
  let x = 0;
  for (const ch of date) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
  return DAILY_IDS[x % DAILY_IDS.length] ?? "win3";
}

export function emptyProgress(date: string): Progress {
  return {
    v: 1, battlesWon: 0, gamesWon: 0, gamesPlayed: 0, got: {}, best: [],
    daily: { date, id: dailyFor(date), n: 0, done: false }, streak: 0, lastDone: "", missions: [],
  };
}

/** A stored value made safe (unknown shape, old version, another day's task). */
export function normalizeProgress(raw: unknown, date: string): Progress {
  const p = raw as Partial<Progress> | null;
  if (!p || typeof p !== "object" || p.v !== 1) return emptyProgress(date);
  const base = emptyProgress(date);
  const out: Progress = {
    ...base,
    battlesWon: Number(p.battlesWon) || 0,
    gamesWon: Number(p.gamesWon) || 0,
    gamesPlayed: Number(p.gamesPlayed) || 0,
    got: typeof p.got === "object" && p.got ? { ...p.got } : {},
    best: Array.isArray(p.best) ? p.best.slice(0, BEST_GAMES) : [],
    streak: Number(p.streak) || 0,
    lastDone: typeof p.lastDone === "string" ? p.lastDone : "",
    missions: Array.isArray(p.missions) ? p.missions.filter(isMissionId) : [],
  };
  if (p.daily && p.daily.date === date) out.daily = { ...p.daily };
  return out;
}

function prevDay(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return dayKey(new Date(y ?? 2000, (m ?? 1) - 1, (d ?? 1) - 1));
}

/** Adds to the daily task; returns true when this completed it. */
function addDaily(p: Progress, id: DailyId, n: number, date: string): boolean {
  if (p.daily.date !== date) p.daily = { date, id: dailyFor(date), n: 0, done: false };
  if (p.daily.id !== id || p.daily.done || n <= 0) return false;
  p.daily.n = Math.min(DAILY_GOAL[id], p.daily.n + n);
  if (p.daily.n < DAILY_GOAL[id]) return false;
  p.daily.done = true;
  p.streak = p.lastDone === prevDay(date) ? p.streak + 1 : 1;
  p.lastDone = date;
  return true;
}

function grant(p: Progress, id: AchievementId, date: string, out: AchievementId[]): void {
  if (p.got[id]) return;
  p.got[id] = date;
  out.push(id);
}

export interface ProgressChange {
  achievements: AchievementId[];
  dailyDone: boolean;
}

/** A battle the viewer took part in has ended. */
export function recordBattle(p: Progress, r: BattleReport, date: string): ProgressChange {
  const out: AchievementId[] = [];
  let daily = false;
  if (!r.won) return { achievements: out, dailyDone: false };
  p.battlesWon++;
  const myLoss = r.mine.reduce((s, l) => s + l.lost, 0);
  const kills = r.foe.reduce((s, l) => s + l.lost, 0);
  grant(p, "firstBattle", date, out);
  if (myLoss === 0) grant(p, "flawless", date, out);
  if (kills >= MASSACRE_KILLS) grant(p, "massacre", date, out);
  if (p.battlesWon >= 25) grant(p, "battles25", date, out);
  daily = addDaily(p, "win3", 1, date) || daily;
  if (myLoss === 0) daily = addDaily(p, "flawless", 1, date) || daily;
  daily = addDaily(p, "kill300", kills, date) || daily;
  if (kills >= MASSACRE_KILLS) daily = addDaily(p, "massacre", 1, date) || daily;
  return { achievements: out, dailyDone: daily };
}

/** Score of a finished game for the best games table: fast wins on hard maps score most. */
export function gameScore(won: boolean, days: number, level: number, ai: string): number {
  const aiBonus = ai === "hard" ? 1.5 : ai === "easy" ? 0.6 : 1;
  const base = won ? 1000 + Math.max(0, 120 - days) * 15 + level * 40 : level * 30 + Math.min(days, 120) * 2;
  return Math.round(base * aiBonus);
}

/** Checks the state-based achievements (hero level, gold, mines, quests) at any time. */
export function recordState(p: Progress, view: PlayerView, date: string): ProgressChange {
  const out: AchievementId[] = [];
  const s = view.state;
  const me = s.players.find((x) => x.id === view.you);
  if (!me) return { achievements: out, dailyDone: false };
  const level = Math.max(0, ...Object.values(s.heroes).filter((x) => x.owner === view.you).map((x) => x.level));
  if (level >= HERO_LEVEL_GOAL) grant(p, "hero10", date, out);
  if (me.gold >= RICH_GOLD) grant(p, "rich", date, out);
  const mines = s.objects.filter((o) => o.kind === "mine" && !o.gone && o.owner === view.you).length;
  if (mines >= MINES_OWNED) grant(p, "mines", date, out);
  if (QUESTS.every((q) => me.quests[q.id])) grant(p, "allQuests", date, out);
  return { achievements: out, dailyDone: false };
}

/** A game ended for the viewer (won or lost); adds it to the best games table. */
export function recordGame(p: Progress, view: PlayerView, won: boolean, date: string): ProgressChange {
  const st = recordState(p, view, date);
  const out = st.achievements;
  const s = view.state;
  const ai = s.aiLevel ?? "normal";
  const level = Math.max(0, ...Object.values(s.heroes).filter((x) => x.owner === view.you).map((x) => x.level));
  p.gamesPlayed++;
  let daily = false;
  if (won) {
    p.gamesWon++;
    grant(p, "firstWin", date, out);
    if (s.day <= FAST_WIN_DAYS) grant(p, "fastWin", date, out);
    if (ai === "hard") grant(p, "hardWin", date, out);
    daily = addDaily(p, "winGame", 1, date);
    if (s.mission && !p.missions.includes(s.mission)) p.missions.push(s.mission);
  }
  if (p.gamesPlayed >= 10) grant(p, "games10", date, out);
  const rec: GameRecord = { won, days: s.day, level, ai, map: s.mapId, score: gameScore(won, s.day, level, ai), date };
  p.best = [...p.best, rec].sort((a, b) => b.score - a.score).slice(0, BEST_GAMES);
  return { achievements: out, dailyDone: daily };
}

/** The stored progress for today. */
export function loadProgress(now = new Date()): Progress {
  return normalizeProgress(readJson<unknown>(STORAGE_KEYS.progress), dayKey(now));
}

export function saveProgress(p: Progress): void {
  writeJson(STORAGE_KEYS.progress, p);
}

/** A mission is open when it is the first one or the one before it is won. */
export function missionOpen(p: Progress, id: MissionId): boolean {
  const i = MISSIONS.findIndex((m) => m.id === id);
  const prev = i > 0 ? MISSIONS[i - 1] : undefined;
  return i === 0 || (!!prev && p.missions.includes(prev.id));
}
