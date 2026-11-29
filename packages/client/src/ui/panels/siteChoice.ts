import { ALTAR_COST, WANDERER_EXP, WANDERER_GOLD } from "@korony/shared";
import { mePlayer } from "../../game/helpers";
import { fmtNum, t } from "../../i18n";
import { h } from "../dom";
import type { AppApi, PanelSpec } from "./types";

/** The offer of the site the hero stands on (wanderer: gold or experience; altar: an artifact for gold). */
export function siteChoicePanel(app: AppApi): PanelSpec {
  const view = app.view();
  const me = view ? mePlayer(view) : undefined;
  const o = view && me?.siteChoice ? view.state.objects.find((x) => x.id === me.siteChoice) : undefined;
  const body = h("div", { class: "stack", testid: "site-choice" });
  if (!view || !me || !o) {
    body.append(h("p", { class: "fx" }, t("site.nothing")));
    return { id: "site-choice", title: t("site.title"), body, center: true };
  }
  const wanderer = o.site === "wanderer";
  const pick = async (option: 0 | 1): Promise<void> => {
    const res = await app.act({ type: "siteChoice", option });
    if (res.ok) app.closePanel();
  };
  const options = wanderer
    ? [t("site.wanderer.gold", { gold: fmtNum(WANDERER_GOLD) }), t("site.wanderer.exp", { exp: fmtNum(WANDERER_EXP) })]
    : [t("site.altar.pay", { gold: fmtNum(ALTAR_COST) }), t("site.altar.leave")];
  body.append(
    h("p", { class: "camp-intro" }, wanderer ? t("site.wanderer.text") : t("site.altar.text")),
    h(
      "div",
      { class: "choice" },
      h("button", { class: "btn", testid: "site-option-0", disabled: !wanderer && me.gold < ALTAR_COST, onClick: () => void pick(0) }, options[0]),
      h("button", { class: "btn ghost", testid: "site-option-1", onClick: () => void pick(1) }, options[1]),
    ),
  );
  return { id: "site-choice", title: wanderer ? t("site.wanderer.title") : t("site.altar.title"), body, center: true };
}
