import { describe, expect, it } from "vitest";
import { HERO_NAMES } from "@korony/shared";
import { heroPortraitUrl } from "../src/gfx/artUrls";

describe("hero portraits", () => {
  it("every hireable hero has its own portrait", () => {
    for (const name of [...HERO_NAMES.castle, ...HERO_NAMES.necropolis]) {
      expect(heroPortraitUrl(name, "player")).toMatch(/\/art\/portrait-hero-[a-z]+\.webp$/);
    }
  });

  it("starting heroes use their side's portrait", () => {
    expect(heroPortraitUrl("Эльмира", "player")).toBe("/art/portrait-player.webp");
    expect(heroPortraitUrl("Моргот", "enemy")).toBe("/art/portrait-enemy.webp");
  });
});
