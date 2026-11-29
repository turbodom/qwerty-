import { beforeEach, describe, expect, it } from "vitest";
import { createBattle } from "@korony/shared";
import { battleLogLine, battleLosses } from "../src/game/battleLog";
import { setLang } from "../src/i18n";

beforeEach(() => setLang("ru"));

function battle() {
  return createBattle({
    id: "t", seed: 1,
    armies: [[{ unit: "pike", count: 20 }], [{ unit: "skeleton", count: 30 }]],
    heroes: [null, null],
  });
}

describe("battle log", () => {
  it("names the attacker and the target and marks good and bad news for the viewer", () => {
    const b = battle();
    const hit = battleLogLine(b, { type: "damage", stack: 1, amount: 40, killed: 6, source: "melee" }, 0, 0, null);
    expect(hit?.tone).toBe("good");
    expect(hit?.text).toContain("Копейщики");
    expect(hit?.text).toContain("40");
    const back = battleLogLine(b, { type: "damage", stack: 0, amount: 12, killed: 2, source: "retaliation" }, 0, 1, 1);
    expect(back?.tone).toBe("bad");
    expect(battleLogLine(b, { type: "move", stack: 0, to: [1, 1] }, 0, 0, null)).toBeNull();
    expect(battleLogLine(b, { type: "round", round: 2 }, 0, null, null)?.text).toContain("2");
  });

  it("counts the losses of both sides by unit", () => {
    const b = battle();
    b.stacks[0]!.count = 15;
    b.stacks[1]!.count = 0;
    const l = battleLosses(b, 0);
    expect(l.mine).toEqual([{ unit: "pike", lost: 5, left: 15 }]);
    expect(l.foe).toEqual([{ unit: "skeleton", lost: 30, left: 0 }]);
  });
});
