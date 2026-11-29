/** Full-stage screens: login, lobby and the online waiting room. */
import { AI_LEVELS, ROOM_CODE_MAX, isAiLevel } from "@korony/shared";
import type { AiLevel, MissionId } from "@korony/shared";
import type { User } from "../api";
import { t } from "../i18n";
import { STORAGE_KEYS, readItem, writeItem } from "../storage";
import { AI_MAP_CHOICES, DEFAULT_MAP_ID } from "../config";
import type { AiMapChoice } from "../config";
import { artUrl } from "../gfx/artUrls";
import { h } from "./dom";
import { settingsBlock } from "./panels/misc";
import { campaignCard, dailyCard } from "./panels/progress";

export interface ScreenApi {
  user(): User | null;
  piState(): "checking" | "available" | "unavailable";
  savedLocalDay(): number | null;
  hasOnlineResume(): boolean;
  loginPi(): Promise<void>;
  loginGuest(username: string): Promise<void>;
  continueAsGuest(): void;
  logout(): void;
  goLogin(): void;
  playAi(fresh: boolean): void;
  playTutorial(): void;
  playOnline(code?: string): void;
  resumeOnline(): void;
  openShop(): void;
  openProgress(): void;
  openMission(id: MissionId): void;
  openWorld(): void;
  cancelOnline(): void;
  rerender(): void;
}

const CODE_RE = new RegExp(`^[A-Za-z0-9]{1,${ROOM_CODE_MAX}}$`);
const NAME_RE = /^[\p{L}\p{N}_-]{2,20}$/u;

function crest(): HTMLElement {
  return h("img", { class: "crest", src: artUrl("logo"), alt: "" });
}

/** Map chosen for the next game against the AI (remembered in storage). */
export function chosenAiMap(): AiMapChoice {
  const saved = readItem(STORAGE_KEYS.aiMap);
  return (AI_MAP_CHOICES as readonly string[]).includes(saved ?? "") ? (saved as AiMapChoice) : DEFAULT_MAP_ID;
}

function mapLabel(id: AiMapChoice): string {
  switch (id) {
    case "random-s": return t("lobby.mapSize.s");
    case "random-m": return t("lobby.mapSize.m");
    case "random-l": return t("lobby.mapSize.l");
    case "valley": return t("lobby.mapSize.valley");
  }
}

/** AI difficulty for the next game (remembered in storage, "normal" by default). */
export function chosenAiLevel(): AiLevel {
  const saved = readItem(STORAGE_KEYS.aiLevel);
  return isAiLevel(saved) ? saved : "normal";
}

function levelPicker(api: ScreenApi): HTMLElement {
  const current = chosenAiLevel();
  return h(
    "div",
    { class: "row", testid: "ai-level" },
    h("span", { class: "muted" }, t("lobby.aiLevel")),
    h(
      "div",
      { style: "display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end" },
      ...AI_LEVELS.map((id) =>
        h(
          "button",
          {
            class: id === current ? "btn small" : "btn ghost small",
            testid: `ai-level-${id}`,
            onClick: () => {
              writeItem(STORAGE_KEYS.aiLevel, id);
              api.rerender();
            },
          },
          t(`lobby.aiLevel.${id}`),
        ),
      ),
    ),
  );
}

function mapPicker(api: ScreenApi): HTMLElement {
  const current = chosenAiMap();
  return h(
    "div",
    { class: "row", testid: "ai-map" },
    h("span", { class: "muted" }, t("lobby.mapSize")),
    h(
      "div",
      { style: "display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end" },
      ...AI_MAP_CHOICES.map((id) =>
        h(
          "button",
          {
            class: id === current ? "btn small" : "btn ghost small",
            testid: `ai-map-${id}`,
            onClick: () => {
              writeItem(STORAGE_KEYS.aiMap, id);
              api.rerender();
            },
          },
          mapLabel(id),
        ),
      ),
    ),
  );
}

function header(): HTMLElement[] {
  return [crest(), h("h1", null, t("app.title")), h("p", { class: "sub" }, t("app.subtitle"))];
}

/** Rising embers over the poster art (a dozen CSS particles with a fixed life; none with reduced motion). */
function embers(): HTMLElement {
  const box = h("div", { class: "embers" });
  for (let i = 0; i < 14; i++) {
    const e = h("i");
    e.style.setProperty("--x", `${(i * 37) % 100}%`);
    e.style.setProperty("--d", `${5 + ((i * 7) % 6)}s`);
    e.style.setProperty("--delay", `${-((i * 1.3) % 8)}s`);
    e.style.setProperty("--s", `${2 + (i % 3)}px`);
    box.append(e);
  }
  return box;
}

/** The first impression: the key art with the crest and the title over it. */
function poster(): HTMLElement {
  return h("div", { class: "poster" }, embers(), h("div", { class: "poster-title" }, header()));
}

let loginBusy = false;
let loginError = "";

export function loginScreen(api: ScreenApi): HTMLElement {
  const inner = h("div", { class: "inner" }, poster());
  const card = h("div", { class: "card" }, h("h2", null, t("login.title")));
  const pi = api.piState();
  if (pi === "checking") {
    card.append(h("div", { class: "spinner" }), h("p", { class: "fx" }, t("login.piChecking")));
  } else if (pi === "available") {
    card.append(
      h("p", { class: "fx" }, t("login.piHint")),
      h(
        "button",
        {
          class: "btn block",
          testid: "login-pi",
          disabled: loginBusy,
          onClick: async () => {
            loginBusy = true;
            loginError = "";
            api.rerender();
            try {
              await api.loginPi();
            } catch (e) {
              loginError = t("login.piFailed", { message: e instanceof Error ? e.message : String(e) });
            } finally {
              loginBusy = false;
              api.rerender();
            }
          },
        },
        loginBusy ? t("login.inProgress") : t("login.piButton"),
      ),
    );
  } else {
    const input = h("input", {
      class: "field",
      placeholder: t("login.username"),
      maxLength: 20,
      autocomplete: "nickname",
      testid: "guest-name",
      ariaLabel: t("login.username"),
      value: readItem(STORAGE_KEYS.guestName) ?? "",
    });
    const submit = async (): Promise<void> => {
      const name = input.value.trim();
      if (!NAME_RE.test(name)) {
        loginError = t("login.usernameInvalid");
        api.rerender();
        return;
      }
      loginBusy = true;
      loginError = "";
      api.rerender();
      try {
        await api.loginGuest(name);
      } catch (e) {
        loginError = e instanceof Error ? e.message : String(e);
      } finally {
        loginBusy = false;
        api.rerender();
      }
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") void submit();
    });
    card.append(
      h("p", { class: "fx" }, t("login.guestLoginHint")),
      input,
      h(
        "button",
        { class: "btn block", testid: "login-guest", disabled: loginBusy, onClick: () => void submit() },
        loginBusy ? t("login.inProgress") : t("login.guestButton"),
      ),
    );
  }
  if (loginError) card.append(h("p", { class: "error-text", role: "alert" }, loginError));
  inner.append(card);
  inner.append(
    h(
      "div",
      { class: "card" },
      h("button", { class: "btn ghost block", testid: "no-login", onClick: () => api.continueAsGuest() }, t("login.noLogin")),
      h("p", { class: "fx" }, t("login.noLoginHint")),
    ),
  );
  inner.append(h("div", { class: "card" }, settingsBlock(() => api.rerender())));
  return inner;
}

let codeError = "";

export function lobbyScreen(api: ScreenApi): HTMLElement {
  const user = api.user();
  const inner = h("div", { class: "inner" }, poster());

  // account
  const premium = user?.premiumUntil && user.premiumUntil > Date.now();
  inner.append(
    h(
      "div",
      { class: "card" },
      h(
        "div",
        { class: "row" },
        h(
          "div",
          null,
          user
            ? h("b", { testid: "greeting" }, t("lobby.greeting", { name: user.username }))
            : h("span", { class: "muted" }, t("lobby.guest")),
          premium ? h("span", { class: "badge", style: "margin-left:6px" }, t("lobby.premium")) : null,
        ),
        user
          ? h("button", { class: "btn ghost small", onClick: () => api.logout() }, t("lobby.logout"))
          : h("button", { class: "btn ghost small", testid: "lobby-login", onClick: () => api.goLogin() }, t("lobby.login")),
      ),
    ),
  );

  // vs AI
  const saved = api.savedLocalDay();
  inner.append(
    h(
      "div",
      { class: "card" },
      mapPicker(api),
      levelPicker(api),
      h("button", { class: "btn block", testid: "play-ai", onClick: () => api.playAi(true) }, t("lobby.playAi")),
      saved !== null
        ? h(
            "button",
            { class: "btn ghost block", testid: "continue-ai", onClick: () => api.playAi(false) },
            t("lobby.continueAi", { day: saved }),
          )
        : null,
      h("p", { class: "fx" }, t("lobby.playAiHint")),
      h("button", { class: "btn ghost block", testid: "play-tutorial", onClick: () => api.playTutorial() }, t("lobby.tutorial")),
    ),
  );

  // the campaign, the daily task, achievements and records
  inner.append(campaignCard((id) => api.openMission(id)));
  inner.append(dailyCard(() => api.openProgress()));

  // the shared seasonal world
  inner.append(
    h(
      "div",
      { class: "card world-card" },
      h("img", { class: "world-card-art", src: artUrl("world-map"), alt: "" }),
      h("h2", null, t("world.title")),
      h("p", { class: "fx" }, user ? t("world.lobbyHint") : t("world.needsLogin")),
      user
        ? h("button", { class: "btn block", testid: "open-world", onClick: () => api.openWorld() }, t("world.open"))
        : h("button", { class: "btn ghost block", onClick: () => api.goLogin() }, t("lobby.login")),
    ),
  );

  // online
  const online = h("div", { class: "card" }, h("h2", null, t("lobby.online")));
  if (user) {
    if (api.hasOnlineResume()) {
      online.append(h("button", { class: "btn block", testid: "resume-online", onClick: () => api.resumeOnline() }, t("lobby.reconnect")));
    }
    const code = h("input", {
      class: "field",
      placeholder: t("lobby.codePlaceholder"),
      maxLength: ROOM_CODE_MAX,
      autocomplete: "off",
      testid: "room-code",
      ariaLabel: t("lobby.codePlaceholder"),
    });
    const join = (): void => {
      const v = code.value.trim();
      if (!CODE_RE.test(v)) {
        codeError = t("lobby.codeInvalid");
        api.rerender();
        return;
      }
      codeError = "";
      api.playOnline(v.toUpperCase());
    };
    code.addEventListener("keydown", (e) => {
      if (e.key === "Enter") join();
    });
    online.append(
      h("button", { class: "btn ghost block", testid: "quick-match", onClick: () => api.playOnline() }, t("lobby.quickMatch")),
      h("button", { class: "btn ghost block", testid: "friend-create", onClick: () => api.playOnline(makeRoomCode()) }, t("lobby.friendCreate")),
      h("div", { class: "seg", style: "grid-template-columns: 1fr auto" }, code, h("button", { class: "btn ghost", onClick: join }, t("lobby.friendJoin"))),
    );
    if (codeError) online.append(h("p", { class: "error-text" }, codeError));
  } else {
    online.append(
      h("p", { class: "fx" }, t("lobby.onlineNeedsLogin")),
      h("button", { class: "btn ghost block", onClick: () => api.goLogin() }, t("lobby.login")),
    );
  }
  inner.append(online);

  inner.append(
    h(
      "div",
      { class: "card" },
      h("button", { class: "btn ghost block", testid: "open-shop", onClick: () => api.openShop() }, t("lobby.shop")),
      settingsBlock(() => api.rerender()),
    ),
  );

  const helpKeys = ["help.1", "help.2", "help.3", "help.4", "help.5", "help.6", "help.7", "help.8"] as const;
  inner.append(
    h(
      "div",
      { class: "card" },
      h("details", { class: "help" }, h("summary", null, t("lobby.howTo")), h("ul", null, helpKeys.map((k) => h("li", null, t(k))))),
    ),
  );
  return inner;
}

export function waitingScreen(api: ScreenApi, code: string | undefined, status: "connecting" | "waiting" | "reconnecting"): HTMLElement {
  const inner = h("div", { class: "inner" }, header());
  const card = h("div", { class: "card", testid: "waiting" }, h("div", { class: "spinner" }));
  card.append(
    h(
      "p",
      { style: "text-align:center" },
      status === "connecting" ? t("online.connecting") : status === "reconnecting" ? t("online.reconnecting") : code ? t("online.waiting") : t("online.searching"),
    ),
  );
  if (code) {
    card.append(h("div", { class: "code-box", testid: "room-code-box" }, code), h("p", { class: "fx", style: "text-align:center" }, t("online.codeHint")));
  }
  card.append(h("button", { class: "btn ghost block", onClick: () => api.cancelOnline() }, t("common.cancel")));
  inner.append(card);
  return inner;
}

/** Six characters without look-alikes (0/O, 1/I), from the platform CSPRNG. */
export function makeRoomCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const a = new Uint32Array(6);
  crypto.getRandomValues(a);
  return Array.from(a, (n) => alphabet[n % alphabet.length] ?? "A").join("");
}
