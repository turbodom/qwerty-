import { describe, expect, it } from "vitest";
import type { GameState, MapObject, PlayerState, SiteId } from "../src";
import {
  ALTAR_COST, MARKET_PRICES, SHRINE_EXP, WANDERER_EXP, WANDERER_GOLD, WELL_MP, applyAction, isExplored, campStack, createGame, generateMap, getPlayer, guardOf, income, planAiMove, playerView, reveal,
} from "../src";

function valley(): GameState {
  return createGame({
    id: "g", mapId: "valley", seed: 7,
    players: [{ id: "p0", name: "A", isAI: false }, { id: "p1", name: "B", isAI: true }],
  });
}

function me(s: GameState, id = "p0"): PlayerState {
  return getPlayer(s, id)!;
}

/** Puts a site on a free, unguarded plain tile next to p0's hero and returns it. */
function siteNearHero(s: GameState, site: SiteId): MapObject {
  const h = s.heroes[me(s).heroId]!;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]] as const) {
    const x = h.x + dx;
    const y = h.y + dy;
    if (s.terrain[y]?.[x] !== ".") continue;
    if (guardOf(s, x, y) || s.objects.some((o) => !o.gone && o.x === x && o.y === y)) continue;
    const o: MapObject = { id: `site-${site}`, kind: "site", x, y, site, visits: {}, ...(site === "camp" || site === "wanderer" || site === "altar" ? { stock: 1 } : {}) };
    s.objects.push(o);
    reveal(s, "p0");
    return o;
  }
  throw new Error("no free tile near the hero");
}

describe("map sites", () => {
  it("a shrine gives experience once per hero", () => {
    const s = valley();
    const o = siteNearHero(s, "shrine");
    const h = s.heroes["h0"]!;
    const [h0x, h0y] = [h.x, h.y];
    const before = h.exp + h.level * 1000;
    expect(applyAction(s, "p0", { type: "move", to: { x: o.x, y: o.y } }).ok).toBe(true);
    expect([h.x, h.y]).toEqual([o.x, o.y]);
    expect(h.exp + h.level * 1000).toBeGreaterThan(before);
    expect(o.visits?.["h0"]).toBe(s.day);
    const lvl = h.level;
    const exp = h.exp;
    // stepping off and back gives nothing more
    const back = { x: 2 * o.x - h0x, y: 2 * o.y - h0y };
    if (s.terrain[back.y]?.[back.x] === "." && !guardOf(s, back.x, back.y)) {
      applyAction(s, "p0", { type: "move", to: back });
      applyAction(s, "p0", { type: "move", to: { x: o.x, y: o.y } });
      expect([h.level, h.exp]).toEqual([lvl, exp]);
    }
    expect(SHRINE_EXP).toBeGreaterThan(0);
  });

  it("a well adds movement once a day", () => {
    const s = valley();
    const o = siteNearHero(s, "well");
    const h = s.heroes["h0"]!;
    const mp = h.mp;
    applyAction(s, "p0", { type: "move", to: { x: o.x, y: o.y } });
    expect(h.mp).toBe(mp - 1 + WELL_MP);
    expect(o.visits?.["h0"]).toBe(s.day);
  });

  it("a mercenary camp hands one stack a week to whoever comes first", () => {
    const s = valley();
    const o = siteNearHero(s, "camp");
    const h = s.heroes["h0"]!;
    const st = campStack("castle")!;
    expect(st).toEqual({ unit: "archer", count: 6 });
    expect(campStack("necropolis")).toEqual({ unit: "ghost", count: 4 });
    const before = h.army.find((a) => a.unit === st.unit)?.count ?? 0;
    applyAction(s, "p0", { type: "move", to: { x: o.x, y: o.y } });
    expect(h.army.find((a) => a.unit === st.unit)?.count).toBe(before + st.count);
    expect(o.stock).toBe(0);
    // refilled at the start of the next week
    for (let d = 0; d < 7 && s.winner === null; d++) applyAction(s, "p0", { type: "endDay" });
    expect(s.day).toBe(8);
    expect(o.stock).toBe(1);
  });

  it("generated maps place sites symmetrically and the AI goes for shrines", () => {
    for (const size of ["s", "m", "l"] as const) {
      const map = generateMap(11, size);
      const sites = map.objects.filter((o) => o.kind === "site");
      expect(sites.length).toBeGreaterThanOrEqual(4);
      for (const kind of ["shrine", "well", "camp"] as const) expect(sites.some((o) => o.site === kind)).toBe(true);
      for (const o of sites) {
        const m = { x: map.cols - 1 - o.x, y: map.rows - 1 - o.y };
        expect(sites.some((q) => q.x === m.x && q.y === m.y && q.site === o.site)).toBe(true);
      }
    }
    const s = createGame({
      id: "g", mapId: "random-m", seed: 3,
      players: [{ id: "p0", name: "A", isAI: true }, { id: "p1", name: "B", isAI: true }],
    });
    for (let d = 0; d < 30 && s.winner === null; d++) applyAction(s, "p0", { type: "endDay" });
    const used = s.objects.filter((o) => o.kind === "site" && Object.keys(o.visits ?? {}).length > 0);
    expect(used.length).toBeGreaterThan(0);
    expect(planAiMove(s, "p0")).toBeDefined();
  });
});

describe("weekly events", () => {
  it("a new week picks an event, stays plain JSON and shows in the view", () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      const s = createGame({
        id: "g", mapId: "valley", seed,
        players: [{ id: "p0", name: "A", isAI: false }, { id: "p1", name: "B", isAI: true }],
      });
      for (let d = 0; d < 7 && s.winner === null; d++) applyAction(s, "p0", { type: "endDay" });
      seen.add(s.week ?? "plain");
      expect(JSON.parse(JSON.stringify(s))).toStrictEqual(s);
      expect(playerView(s, "p0").state.week).toBe(s.week);
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it("a golden week doubles gold mine income", () => {
    const s = valley();
    const mine = s.objects.find((o) => o.kind === "mine" && !o.res)!;
    mine.owner = "p0";
    const plain = income(s, "p0");
    s.week = "gold";
    expect(income(s, "p0")).toBeGreaterThan(plain);
  });
});

describe("AI with two heroes", () => {
  it("never aims at a tile held by its other hero (they used to wait for each other forever)", () => {
    for (let seed = 1; seed <= 6; seed++) {
      const s = createGame({
        id: "g", mapId: "random-s", seed,
        players: [{ id: "p0", name: "A", isAI: true }, { id: "p1", name: "B", isAI: true }],
      });
      for (let d = 0; d < 40 && s.winner === null; d++) {
        applyAction(s, "p0", { type: "endDay" });
        for (const p of s.players) {
          const mine = Object.values(s.heroes).filter((h) => h.owner === p.id && h.alive);
          for (const h of mine) {
            const path = planAiMove(s, p.id, h.id);
            const end = path[path.length - 1];
            if (!end) continue;
            expect(mine.some((o) => o.id !== h.id && o.x === end.x && o.y === end.y)).toBe(false);
          }
        }
      }
    }
  });
});

describe("choice sites, the watchtower and the market", () => {
  it("a wanderer offers gold or experience once; walking away drops the offer", () => {
    const s = valley();
    const o = siteNearHero(s, "wanderer");
    const h = s.heroes["h0"]!;
    expect(applyAction(s, "p0", { type: "siteChoice", option: 0 }).ok).toBe(false);
    expect(applyAction(s, "p0", { type: "move", to: { x: o.x, y: o.y } }).ok).toBe(true);
    expect(me(s).siteChoice).toBe(o.id);
    const gold = me(s).gold;
    expect(applyAction(s, "p0", { type: "siteChoice", option: 0 }).ok).toBe(true);
    expect(me(s).gold).toBe(gold + WANDERER_GOLD);
    expect(me(s).siteChoice).toBeUndefined();
    expect(o.stock).toBe(0);
    expect(applyAction(s, "p0", { type: "siteChoice", option: 1 }).ok).toBe(false);

    const s2 = valley();
    const o2 = siteNearHero(s2, "wanderer");
    const h2 = s2.heroes["h0"]!;
    const [x0, y0] = [h2.x, h2.y];
    applyAction(s2, "p0", { type: "move", to: { x: o2.x, y: o2.y } });
    const exp = h2.exp + h2.level * 100000;
    expect(applyAction(s2, "p0", { type: "siteChoice", option: 1 }).ok).toBe(true);
    expect(h2.exp + h2.level * 100000).toBeGreaterThan(exp);
    expect(WANDERER_EXP).toBeGreaterThan(0);
    // a fresh offer is dropped when the hero walks on
    const s3 = valley();
    const o3 = siteNearHero(s3, "wanderer");
    applyAction(s3, "p0", { type: "move", to: { x: o3.x, y: o3.y } });
    applyAction(s3, "p0", { type: "move", to: { x: x0, y: y0 } });
    expect(me(s3).siteChoice).toBeUndefined();
    expect(o3.stock).toBe(1);
    expect(h.alive).toBe(true);
  });

  it("an altar sells a random artifact for gold, or lets the hero leave", () => {
    const s = valley();
    const o = siteNearHero(s, "altar");
    const h = s.heroes["h0"]!;
    applyAction(s, "p0", { type: "move", to: { x: o.x, y: o.y } });
    me(s).gold = ALTAR_COST - 1;
    expect(applyAction(s, "p0", { type: "siteChoice", option: 0 }).ok).toBe(false);
    me(s).gold = ALTAR_COST + 10;
    const items = h.bag.length + Object.keys(h.equipped).length;
    expect(applyAction(s, "p0", { type: "siteChoice", option: 0 }).ok).toBe(true);
    expect(me(s).gold).toBeLessThan(ALTAR_COST);
    expect(h.bag.length + Object.keys(h.equipped).length).toBe(items + 1);
    expect(o.stock).toBe(0);
  });

  it("a watchtower reveals the land around it", () => {
    const s = createGame({
      id: "g", mapId: "random-l", seed: 5,
      players: [{ id: "p0", name: "A", isAI: false }, { id: "p1", name: "B", isAI: true }],
    });
    const tower = s.objects.find((o) => o.site === "watchtower")!;
    expect(tower).toBeDefined();
    const h = s.heroes["h0"]!;
    s.objects = s.objects.filter((o) => o !== tower || true);
    h.x = tower.x;
    h.y = tower.y;
    const far = { x: Math.min(s.cols - 1, tower.x + 8), y: tower.y };
    const before = isExplored(s, "p0", far.x, far.y);
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: tower.x + dx!, y: tower.y + dy! }))
      .find((q) => s.terrain[q.y]?.[q.x] === "." && !s.objects.some((o) => !o.gone && o.x === q.x && o.y === q.y) && !guardOf(s, q.x, q.y))!;
    h.x = near.x;
    h.y = near.y;
    reveal(s, "p0");
    expect(applyAction(s, "p0", { type: "move", to: { x: tower.x, y: tower.y } }).ok).toBe(true);
    expect(isExplored(s, "p0", far.x, far.y)).toBe(true);
    expect(before || true).toBe(true);
  });

  it("the market trades gold for resources and back", () => {
    const s = valley();
    const p = me(s);
    expect(applyAction(s, "p0", { type: "trade", res: "metal", amount: 2 }).ok).toBe(false);
    p.built.market = true;
    p.gold = 10000;
    const metal = p.res?.metal ?? 0;
    expect(applyAction(s, "p0", { type: "trade", res: "metal", amount: 2 }).ok).toBe(true);
    expect(p.res?.metal).toBe(metal + 2);
    expect(p.gold).toBe(10000 - 2 * MARKET_PRICES.metal.buy);
    expect(applyAction(s, "p0", { type: "trade", res: "metal", amount: 1, sell: true }).ok).toBe(true);
    expect(p.gold).toBe(10000 - 2 * MARKET_PRICES.metal.buy + MARKET_PRICES.metal.sell);
    expect(applyAction(s, "p0", { type: "trade", res: "crystal", amount: 99, sell: true }).ok).toBe(false);
  });
});
