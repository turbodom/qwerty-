import { MISSIONS, MISSION_BY_ID } from "@korony/shared";
import type { MissionId } from "@korony/shared";
import { ACHIEVEMENT_IDS, DAILY_GOAL, loadProgress, missionOpen } from "../../game/progress";
import { missionGoal, missionIntro, missionName } from "../../i18n/catalog";
import type { AchievementId, DailyId } from "../../game/progress";
import { fmtNum, t } from "../../i18n";
import type { I18nKey } from "../../i18n";
import { h } from "../dom";
import type { AppApi, PanelFactory, PanelSpec } from "./types";

export function achievementName(id: AchievementId): string {
  return t(`ach.${id}` as I18nKey);
}

function achievementDesc(id: AchievementId): string {
  return t(`ach.${id}.desc` as I18nKey);
}

function dailyText(id: DailyId): string {
  return t(`daily.${id}` as I18nKey, { n: DAILY_GOAL[id] });
}

function aiLabel(ai: string): string {
  return ai === "easy" || ai === "normal" || ai === "hard" ? t(`lobby.aiLevel.${ai}` as I18nKey) : ai;
}

/** The lobby card: today's task with its progress and the streak, and the button to the full list. */
export function dailyCard(open: () => void): HTMLElement {
  const p = loadProgress();
  const d = p.daily;
  const goal = DAILY_GOAL[d.id];
  const got = ACHIEVEMENT_IDS.filter((id) => p.got[id]).length;
  return h(
    "div",
    { class: "card daily-card", testid: "daily-card" },
    h("h2", null, t("daily.title")),
    h("p", { class: d.done ? "daily-done" : "" }, d.done ? `✓ ${dailyText(d.id)}` : dailyText(d.id)),
    h("div", { class: "progress" }, h("i", { style: `width:${Math.round((d.n / goal) * 100)}%` })),
    h("p", { class: "fx" }, d.done ? t("daily.doneHint", { n: p.streak }) : t("daily.progress", { n: fmtNum(d.n), goal: fmtNum(goal) })),
    h(
      "button",
      { class: "btn ghost block", testid: "open-progress", onClick: open },
      t("ach.open", { n: got, total: ACHIEVEMENT_IDS.length }),
    ),
  );
}

/** Achievements and the best games on this device. */
export function progressPanel(): PanelSpec {
  const p = loadProgress();
  const body = h("div", { class: "stack" });
  body.append(
    h("p", { class: "fx" }, t("ach.summary", { won: p.gamesWon, played: p.gamesPlayed, battles: p.battlesWon, streak: p.streak })),
    h("div", { class: "section-title" }, t("ach.title")),
    h(
      "div",
      { class: "ach-grid", testid: "achievements" },
      ACHIEVEMENT_IDS.map((id) =>
        h(
          "div",
          { class: `ach${p.got[id] ? " got" : ""}`, title: achievementDesc(id) },
          h("span", { class: "ach-ico" }, p.got[id] ? "★" : "☆"),
          h("div", null, h("b", null, achievementName(id)), h("div", { class: "fx" }, achievementDesc(id))),
        ),
      ),
    ),
    h("div", { class: "section-title" }, t("best.title")),
  );
  if (p.best.length === 0) body.append(h("p", { class: "fx" }, t("best.empty")));
  else {
    body.append(
      h(
        "ol",
        { class: "wlist best-list", testid: "best-games" },
        p.best.map((g) =>
          h(
            "li",
            null,
            h("b", null, fmtNum(g.score)),
            h("span", null, t(g.won ? "best.won" : "best.lost", { days: g.days, level: g.level, ai: aiLabel(g.ai) })),
            h("small", null, g.date),
          ),
        ),
      ),
    );
  }
  return { id: "progress", title: t("ach.panelTitle"), body };
}

/** The lobby card of the campaign: the three missions, won, open or locked. */
export function campaignCard(open: (id: MissionId) => void): HTMLElement {
  const p = loadProgress();
  const done = MISSIONS.filter((m) => p.missions.includes(m.id)).length;
  return h(
    "div",
    { class: "card campaign-card", testid: "campaign-card" },
    h("h2", null, t("camp.title")),
    h("p", { class: "fx" }, done === MISSIONS.length ? t("camp.allDone") : t("camp.hint", { n: done, total: MISSIONS.length })),
    h(
      "div",
      { class: "camp-list" },
      MISSIONS.map((m) => {
        const won = p.missions.includes(m.id);
        const ok = missionOpen(p, m.id);
        return h(
          "button",
          {
            class: `btn ghost block camp-btn${won ? " won" : ""}`,
            testid: `mission-${m.id}`,
            disabled: !ok,
            title: ok ? missionGoal(m.id) : t("camp.locked"),
            onClick: () => open(m.id),
          },
          h("span", { class: "camp-mark" }, won ? "★" : ok ? String(m.index) : "🔒"),
          h("span", null, t("camp.mission", { n: m.index, name: missionName(m.id) })),
        );
      }),
    ),
  );
}

/** Mission briefing: the story, the goal and the rules, with the start button. */
export function missionPanel(id: MissionId): PanelFactory {
  return (app: AppApi): PanelSpec => {
    const m = MISSION_BY_ID[id];
    const p = loadProgress();
    const rules: string[] = [t(`lobby.aiLevel.${m.aiLevel}` as I18nKey)];
    if (m.dayLimit) rules.push(t("camp.dayLimit", { n: m.dayLimit }));
    if (m.bonusArmy || m.bonusGold || m.bonusRes) rules.push(t("camp.bonus"));
    const body = h(
      "div",
      { class: "stack", testid: "mission-brief" },
      h("p", { class: "camp-intro" }, missionIntro(id)),
      h("div", { class: "section-title" }, t("camp.goal")),
      h("p", null, h("b", null, missionGoal(id))),
      h("p", { class: "fx" }, t("camp.rules", { list: rules.join(" · ") })),
      p.missions.includes(id) ? h("p", { class: "fx daily-done" }, t("camp.won")) : null,
      h("button", { class: "btn block", testid: "mission-start", onClick: () => app.playMission(id) }, t("camp.start")),
    );
    return { id: "mission", title: t("camp.mission", { n: m.index, name: missionName(id) }), body, center: true };
  };
}
