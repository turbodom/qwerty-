import type { PlayerView } from "@korony/shared";
import type { BattleReport, LogLine, UnitLoss } from "../../game/battleLog";
import { mePlayer, ownerColor } from "../../game/helpers";
import { unitIconUrl } from "../../gfx/bake";
import { fmtNum, t } from "../../i18n";
import { unitName } from "../../i18n/catalog";
import { h } from "../dom";
import { levelUpPanel } from "./levelup";
import type { AppApi, PanelFactory, PanelSpec } from "./types";

function logList(lines: readonly LogLine[]): HTMLElement {
  if (lines.length === 0) return h("p", { class: "fx" }, t("log.empty"));
  // newest first: the latest blow is what the player wants to read
  return h(
    "ul",
    { class: "wlist log battle-log", testid: "battle-log" },
    ...[...lines].reverse().map((l) => h("li", { class: `bl-${l.tone}` }, h("span", null, l.text))),
  );
}

/** The log of the running battle. */
export function battleLogPanel(lines: readonly LogLine[]): PanelFactory {
  return (): PanelSpec => ({ id: "battle-log", title: t("log.title"), body: h("div", { class: "stack" }, logList(lines)) });
}

function lossRows(view: PlayerView | null, owner: string | undefined, losses: readonly UnitLoss[]): HTMLElement {
  const color = view && owner ? ownerColor(view.state, owner) : "blue";
  if (losses.every((l) => l.lost === 0)) return h("p", { class: "fx" }, t("report.none"));
  return h(
    "div",
    { class: "inline" },
    losses
      .filter((l) => l.lost > 0)
      .map((l) =>
        h(
          "span",
          { class: "chip", title: unitName(l.unit) },
          h("img", { src: unitIconUrl(l.unit, color), alt: "" }),
          `${unitName(l.unit)} ${t("report.lostOf", { lost: fmtNum(l.lost), left: fmtNum(l.left) })}`,
        ),
      ),
  );
}

/** Results of a finished battle: the outcome and the losses of both sides, with the full log on demand. */
export function battleReportPanel(report: BattleReport, foeOwner: string | undefined): PanelFactory {
  let showLog = false;
  return (app: AppApi): PanelSpec => {
    const view = app.view();
    const body = h(
      "div",
      { class: "stack", testid: "battle-report" },
      h("p", { class: report.won ? "report-won" : "report-lost" }, h("b", null, t(report.won ? "report.won" : "report.lost"))),
      h("div", { class: "section-title" }, t("report.mine")),
      lossRows(view, view?.you, report.mine),
      h("div", { class: "section-title" }, t("report.foe")),
      lossRows(view, foeOwner, report.foe),
      showLog
        ? logList(report.log)
        : h(
            "button",
            { class: "btn ghost block", testid: "report-log", onClick: () => { showLog = true; app.rerender(); } },
            t("report.showLog"),
          ),
      h("button", { class: "btn block", testid: "report-ok", onClick: () => {
        // a level gained in this battle waits behind the results: offer the skill choice next
        const me = view ? mePlayer(view) : undefined;
        if (me && me.levelChoices.length > 0) app.openPanel(levelUpPanel);
        else app.closePanel();
      } }, t("report.ok")),
    );
    return { id: "battle-report", title: t("report.title"), body, center: true };
  };
}
