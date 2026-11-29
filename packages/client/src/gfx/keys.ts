/** Texture keys and geometry shared by BootScene (which bakes textures) and the scenes that use them. */
import type { ArtifactId, ResourceId, UnitId } from "@korony/shared";
import type { TerrainChar } from "./draw";

/** Texture key prefix of the raw pictures BootScene loads (see SCENE_ART). */
export const PIC_PREFIX = "pic:";

/** Map tile size in world units. */
export const TILE = 64;
/** Prototype map tile size; map textures are baked at TILE / PROTO_TILE. */
export const PROTO_TILE = 42;
export const MAP_K = TILE / PROTO_TILE;

/** Battle hex radius in world units (prototype: 34). */
export const HEX_R = 48;
export const PROTO_HEX_R = 34;
export const BATTLE_K = HEX_R / PROTO_HEX_R;
/** Horizontal distance between hex centres. */
export const HEX_W = Math.sqrt(3) * HEX_R;
/** Margin around the battle grid in world units. */
export const BATTLE_MARGIN = 16;
/** Battle field size in world units: 8 columns (odd rows shifted half a hex) x 11 rows. */
export const BATTLE_W = Math.ceil(8.5 * HEX_W + 2 * BATTLE_MARGIN);
export const BATTLE_H = Math.ceil(17 * HEX_R + 2 * BATTLE_MARGIN);

export type ColorKey = "blue" | "red" | "grey";
export const COLOR_KEYS: readonly ColorKey[] = ["blue", "red", "grey"];
export const BANNER_KEYS: readonly string[] = ["none", "gold", "crimson", "emerald"];

export const TEX = {
  pixel: "px",
  chest: "chest",
  shrine: "site-shrine",
  well: "site-well",
  camp: "site-camp",
  campEmpty: "site-camp-empty",
  wanderer: "site-wanderer",
  wandererGone: "site-wanderer-gone",
  altar: "site-altar",
  altarUsed: "site-altar-used",
  watchtower: "site-watchtower",
  hex: "hex",
  hexReach: "hex-reach",
  hexAttack: "hex-attack",
  hexActive: "hex-active",
  hexSelect: "hex-select",
  rock: "rock",
  rock2: "rock2",
  smoke: "fx-smoke",
  muzzle: "fx-muzzle",
  spark: "fx-spark",
  battleBg: "battle-bg",
  dotGreen: "dot-green",
  dotRed: "dot-red",
  crossGreen: "cross-green",
  crossRed: "cross-red",
  tileMark: "tile-mark",
} as const;

/** Battlefield textures: the burning city (hero duels) plus biome fields picked per battle in BattleScene. */
export const BATTLE_FIELDS = ["battle-bg", "battle-bg-toxic", "battle-bg-forest", "battle-bg-fort"] as const;
export type BattleField = (typeof BATTLE_FIELDS)[number];

/** Cover obstacle texture for a battlefield: the burning city keeps the car wreck and barriers. */
export function rockKey(field: BattleField, n: 1 | 2): string {
  if (field === "battle-bg") return n === 1 ? TEX.rock : TEX.rock2;
  return `rock-${field.slice("battle-bg-".length)}-${n}`;
}

/** Number of plain-tile decoration variants (0 = no grass speck). */
export const PLAIN_VARIANTS = 4;

/** Texture of the painted landscape of map `mapId` (absent when it did not load). */
export function mapKey(mapId: string): string {
  return `landscape-${mapId}`;
}

export function terrainKey(t: TerrainChar, checker: 0 | 1, variant: number): string {
  const name = t === "." ? "plain" : t === "F" ? "forest" : t === "M" ? "mount" : "water";
  return `t-${name}-${checker}-${variant}`;
}

function bannerPart(banner: string | undefined): string {
  return banner && BANNER_KEYS.includes(banner) ? banner : "none";
}

export function castleKey(color: ColorKey, banner?: string): string {
  return `castle-${color}-${bannerPart(banner)}`;
}

export function heroKey(color: ColorKey, banner?: string): string {
  return `hero-${color}-${bannerPart(banner)}`;
}

/** Mine texture per owner colour and what it yields (gold when absent). */
export function mineKey(color: ColorKey | null, res?: ResourceId): string {
  return `mine-${res ?? "gold"}-${color ?? "free"}`;
}

export function artKey(id: ArtifactId): string {
  return `art-${id}`;
}

export function unitKey(unit: UnitId, color: ColorKey): string {
  return `unit-${unit}-${color}`;
}

/** Origins (0..1) of baked textures, so sprites can be placed at the prototype's anchor point. */
export const ORIGINS = new Map<string, { x: number; y: number }>();

export function originOf(key: string): { x: number; y: number } {
  return ORIGINS.get(key) ?? { x: 0.5, y: 0.5 };
}
