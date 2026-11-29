/**
 * Names and descriptions of the shared game catalog (units, buildings, quests, artifacts, skills, spells, sets,
 * slots, shop items) in the current language, and translation of the engine's and server's own Russian messages
 * (toasts and action errors). `@korony/shared` stays Russian-only; Russian is returned unchanged.
 */
import {
  ARTIFACTS, BUILDINGS, HERO_SPECS, MISSION_BY_ID, CLAN_CREATE_COST, FORTIFY_COST, MAX_ARMY_STACKS, QUESTS, SETS, SKILLS, SLOTS, SPELLS, STAT_NAMES, UNITS,
} from "@korony/shared";
import type {
  ArtifactDef, ArtifactId, BuildingId, HeroSpecId, MissionId, QuestId, SetId, ShopItem, SkillId, SlotId, SpellId, StatKey, UnitId,
} from "@korony/shared";
import { getLang } from "./index";

const EN_UNITS: Record<UnitId, { name: string; ability?: string }> = {
  pike: { name: "Pikemen", ability: "+50% damage to flyers" },
  halberd: { name: "Halberdiers", ability: "+50% damage to flyers" },
  archer: { name: "Archers" },
  marksman: { name: "Marksmen" },
  griffin: { name: "Griffins", ability: "retaliates against every attack" },
  royalGriffin: { name: "Royal Griffins", ability: "retaliates against every attack" },
  skeleton: { name: "Skeletons" },
  skeletonWarrior: { name: "Skeleton Warriors" },
  ghost: { name: "Ghosts", ability: "the enemy does not retaliate" },
  spectre: { name: "Spectres", ability: "the enemy does not retaliate; heals from its own blows" },
  lich: { name: "Liches", ability: "also hits adjacent enemies" },
  archLich: { name: "Power Liches", ability: "also hits adjacent enemies" },
  wolf: { name: "Wolves" },
};

const EN_BUILDINGS: Record<BuildingId, { name: string; desc: string }> = {
  griffinTower: { name: "Griffin Tower", desc: "unlocks griffins, 4 a week" },
  mageGuild: { name: "Mage Guild", desc: "unlocks Heal and Haste" },
  mageTower: { name: "Mage Tower", desc: "unlocks Fireball, Stone Skin and Curse" },
  forge: { name: "Forge", desc: "lets you upgrade units" },
  tavern: { name: "Tavern", desc: "lets you hire a second hero" },
  warehouse: { name: "Warehouse", desc: "+2 metal and +1 crystal a day" },
  market: { name: "Market", desc: "trade gold for metal and crystals and back" },
  fort: { name: "Fort", desc: "+50% creature growth, the garrison grows twice as fast" },
  citadel: { name: "Citadel", desc: "another +50% creature growth and +500 gold a day" },
};

const EN_SPELLS: Record<SpellId, string> = {
  bolt: "Lightning", heal: "Heal", haste: "Haste", fireball: "Fireball", stoneskin: "Stone Skin", curse: "Curse",
};

const EN_SKILLS: Record<SkillId, { name: string; desc: string }> = {
  offense: { name: "Offense", desc: "+2 attack" },
  armor: { name: "Armor", desc: "+2 defense" },
  sorcery: { name: "Sorcery", desc: "+1 power" },
  pathfinding: { name: "Pathfinding", desc: "+2 steps a day" },
  luck: { name: "Luck", desc: "+1 luck" },
  leadership: { name: "Leadership", desc: "+1 morale" },
};

const EN_QUESTS: Record<QuestId, string> = {
  chest: "Open a chest",
  mine: "Capture a mine",
  fight: "Defeat a monster guard",
  artifact: "Find an artifact",
  build: "Build something in your castle",
  upgrade: "Upgrade a unit at the forge",
  level3: "Reach level 3",
  conquer: "Capture the enemy castle",
};

const EN_ARTIFACTS: Record<ArtifactId, { name: string; desc?: string }> = {
  sword: { name: "Sword of Might" },
  shield: { name: "Guardian's Shield" },
  rookieMail: { name: "Recruit's Cuirass" },
  apprenticeRing: { name: "Apprentice's Ring" },
  boots: { name: "Wanderer's Boots" },
  windCloak: { name: "Cloak of Wind" },
  luckAmulet: { name: "Amulet of Luck" },
  valorPauldrons: { name: "Pauldrons of Valor" },
  mageRing: { name: "Mage's Ring" },
  crown: { name: "Overlord's Crown" },
  ashHelm: { name: "Ash Helm" },
  ashMail: { name: "Ash Cuirass" },
  ashBlade: { name: "Ash Blade" },
  stormOrb: { name: "Storm Orb", desc: "lightning hits twice as hard" },
};

const EN_STATS: Record<StatKey, string> = {
  atk: "attack",
  def: "defense",
  pow: "power",
  move: "steps a day",
  spd: "unit speed",
  luck: "luck",
  morale: "morale",
  dmgPct: "% damage",
  boltX: "lightning power",
};

const EN_SETS: Record<SetId, { name: string; desc: string }> = {
  ash: { name: "Ash set", desc: "+20% damage for all units, morale +1" },
};

const EN_SLOTS: Record<SlotId, string> = {
  head: "Head", neck: "Neck", shoulders: "Shoulders", torso: "Torso", cloak: "Cloak",
  feet: "Feet", weapon: "Weapon", shield: "Shield", ring1: "Ring", ring2: "Ring",
};

const EN_SHOP: Record<string, { name: string; desc: string }> = {
  banner_gold: { name: "Golden banner", desc: "A golden flag for your hero and castle on the map" },
  banner_crimson: { name: "Crimson banner", desc: "A crimson flag with a black border" },
  banner_emerald: { name: "Emerald banner", desc: "A rare emerald flag with a coat of arms" },
  premium_30: { name: "Premium for 30 days", desc: "A premium mark in the lobby and profile for 30 days" },
  loadout_sword: { name: "Start with the Sword of Might", desc: "Your hero starts the game with the Sword of Might (+2 attack)" },
  loadout_amulet: { name: "Start with the Amulet of Luck", desc: "Your hero starts the game with the Amulet of Luck (+1 luck)" },
  loadout_gold: { name: "War chest", desc: "+1000 gold at the start of the game" },
};

/** Approximate army sizes from `approx` ("мало", "5–9", ...). */
const EN_APPROX: Record<string, string> = { "мало": "few" };

function en(): boolean {
  return getLang() === "en";
}

export function unitName(id: UnitId): string {
  return en() ? EN_UNITS[id].name : UNITS[id].name;
}

export function unitAbility(id: UnitId): string | undefined {
  return en() ? EN_UNITS[id].ability : UNITS[id].ability;
}

export function buildingName(id: BuildingId): string {
  return en() ? EN_BUILDINGS[id].name : BUILDINGS[id].name;
}

export function buildingDesc(id: BuildingId): string {
  return en() ? EN_BUILDINGS[id].desc : BUILDINGS[id].desc;
}

export function spellName(id: SpellId): string {
  return en() ? EN_SPELLS[id] : SPELLS[id].name;
}

export function skillName(id: SkillId): string {
  return en() ? EN_SKILLS[id].name : SKILLS[id].name;
}

export function skillDesc(id: SkillId): string {
  return en() ? EN_SKILLS[id].desc : SKILLS[id].desc;
}

const EN_SPECS: Record<HeroSpecId, { name: string; desc: string }> = {
  archery: { name: "Commander", desc: "+10% damage for all troops" },
  bones: { name: "Lord of Bones", desc: "necromancy raises twice as many skeletons" },
  tactics: { name: "Tactician", desc: "+1 speed for all troops" },
  sorcery: { name: "Battle Mage", desc: "+1 power: stronger spells and more mana" },
  treasury: { name: "Treasurer", desc: "+250 gold a day" },
  scouting: { name: "Pathfinder", desc: "+3 steps a day" },
  witch: { name: "Witch", desc: "+1 power" },
  guard: { name: "Warden", desc: "+2 defense" },
};

export function specName(id: HeroSpecId): string {
  return en() ? EN_SPECS[id].name : HERO_SPECS[id].name;
}

export function specDesc(id: HeroSpecId): string {
  return en() ? EN_SPECS[id].desc : HERO_SPECS[id].desc;
}

const EN_MISSIONS: Record<MissionId, { name: string; intro: string; goal: string }> = {
  border: {
    name: "The Borderland",
    intro: "The necromancer Morgot has crossed into the Valley. Elmira gathers a militia in the last castle of the south. If the Valley falls, nothing will stop the Wasteland.",
    goal: "Capture Morgot's castle or defeat his hero.",
  },
  deadlands: {
    name: "The Deadlands",
    intro: "Morgot has fallen back to the Deadlands and is raising a new army. Time is short: his host grows every week. Strike before he regains his strength.",
    goal: "Win by day 60.",
  },
  throne: {
    name: "Throne of the Wasteland",
    intro: "The last Necropolis fortress stands at the edge of a vast Wasteland. Morgot has gathered everything he has left, and his allies pay him in gold. This is the decisive battle.",
    goal: "Defeat the hard opponent on a large map by day 90.",
  },
};

export function missionName(id: MissionId): string {
  return en() ? EN_MISSIONS[id].name : MISSION_BY_ID[id].name;
}

export function missionIntro(id: MissionId): string {
  return en() ? EN_MISSIONS[id].intro : MISSION_BY_ID[id].intro;
}

export function missionGoal(id: MissionId): string {
  return en() ? EN_MISSIONS[id].goal : MISSION_BY_ID[id].goal;
}

/** Skill level as a roman numeral (I, II, III). */
export function skillLevelLabel(n: number): string {
  return ["", "I", "II", "III"][n] ?? String(n);
}

export function questName(id: QuestId): string {
  if (en()) return EN_QUESTS[id];
  return QUESTS.find((q) => q.id === id)?.name ?? id;
}

export function artifactName(id: ArtifactId): string {
  return en() ? EN_ARTIFACTS[id].name : ARTIFACTS[id].name;
}

/** Effect text of an artifact, e.g. "+2 атака, часть комплекта" / "+2 attack, part of a set". */
export function artifactFx(a: ArtifactDef): string {
  const english = en();
  const parts: string[] = [];
  for (const k of Object.keys(a.fx) as StatKey[]) {
    if (k === "boltX") continue;
    parts.push(`+${String(a.fx[k])} ${english ? EN_STATS[k] : STAT_NAMES[k]}`);
  }
  const desc = english ? EN_ARTIFACTS[a.id].desc : a.desc;
  if (desc) parts.push(desc);
  if (a.set) parts.push(english ? "part of a set" : "часть комплекта");
  return parts.join(", ");
}

export function setName(id: SetId): string {
  return en() ? EN_SETS[id].name : SETS[id].name;
}

export function setDesc(id: SetId): string {
  return en() ? EN_SETS[id].desc : SETS[id].desc;
}

export function slotName(id: SlotId): string {
  return en() ? EN_SLOTS[id] : (SLOTS.find((s) => s.id === id)?.name ?? id);
}

export function shopItemName(item: ShopItem): string {
  return (en() && EN_SHOP[item.id]?.name) || item.name;
}

export function shopItemDesc(item: ShopItem): string {
  return (en() && EN_SHOP[item.id]?.desc) || item.desc;
}

/** Approximate army size label ("мало" → "few"). */
export function countLabel(hint: string): string {
  return en() ? (EN_APPROX[hint] ?? hint) : hint;
}

// ================= engine / server messages =================

/** Exact Russian messages of the engine (action errors, toasts) and the match server. */
const EN_MESSAGES: Record<string, string> = {
  "Сначала закончите бой": "Finish the battle first",
  "Странник уже ушёл своей дорогой.": "The wanderer has gone his way.",
  "Алтарь пуст.": "The altar is empty.",
  "Странник предлагает выбор.": "The wanderer offers a choice.",
  "Алтарь сокровищ ждёт подношения.": "The altar of treasures awaits an offering.",
  "С башни видно далеко вокруг.": "From the tower you see far around.",
  "Алтарю нечего предложить": "The altar has nothing to offer",
  "Здесь нечего выбирать": "There is nothing to choose here",
  "Сначала постройте рынок": "Build a market first",
  "Не хватает ресурса": "Not enough of this resource",
  // Seasonal Wasteland
  "Вы уже в Пустоши": "You are already in the Wasteland",
  "Неизвестная фракция": "Unknown faction",
  "Сначала вступите в Пустошь": "Join the Wasteland first",
  "Нет такого сектора": "No such sector",
  "Этот сектор уже ваш": "This sector is already yours",
  "Сектор слишком далеко: нападать можно рядом со своей землёй": "Too far: you can attack next to your land",
  "Нет энергии: она восстанавливается со временем": "No energy: it refills over time",
  "У вас нет армии: наймите отряды в лагере": "You have no army: hire troops in your camp",
  "Некого нанять или не хватает золота": "Nobody to hire or not enough gold",
  "Подкреплять можно только свои сектора": "You can reinforce only your own sectors",
  "Армия слишком мала для подкрепления": "Your army is too small to leave reinforcements",
  "Забирать войска можно только из своих секторов": "You can withdraw only from your own sectors",
  "В секторе некого забирать": "There is nobody to withdraw",
  "В армии нет места для новых отрядов": "Your army has no room for more unit types",
  "Сначала выйдите из своего клана": "Leave your clan first",
  "Название клана: от 3 до 24 букв или цифр": "Clan name: 3 to 24 letters or digits",
  "Тег клана: от 2 до 4 букв или цифр": "Clan tag: 2 to 4 letters or digits",
  "Такое название или тег уже заняты": "That name or tag is taken",
  [`Основать клан стоит ${CLAN_CREATE_COST} золота`]: `Founding a clan costs ${CLAN_CREATE_COST} gold`,
  "Нет такого клана": "No such clan",
  "В клане нет мест": "The clan is full",
  "Вы не в клане": "You are not in a clan",
  "Неверная сумма": "Invalid amount",
  "Укреплять сектора может только глава клана": "Only the clan leader can fortify sectors",
  "Укреплять можно только земли клана": "You can fortify only clan land",
  [`Нужно ${FORTIFY_COST} золота в казне клана`]: `The clan treasury needs ${FORTIFY_COST} gold`,
  "Недопустимый игрок": "Invalid player",
  "Неизвестное действие": "Unknown action",
  "Вы уже завершили день. Дождитесь соперника": "You have already ended the day. Wait for your opponent",
  "Вы уже завершили день": "You have already ended the day",
  "Ваш герой погиб": "Your hero has fallen",
  "Неверная клетка": "Invalid tile",
  "Герой уже здесь": "The hero is already here",
  "Там туман. Подойдите ближе": "It is foggy there. Come closer",
  "Шаги на сегодня кончились. Завершите день": "No steps left today. End the day",
  "Туда не пройти": "You cannot get there",
  "Там уже идёт бой": "A battle is already going on there",
  "Там уже идёт бой.": "A battle is already going on there.",
  "Герой должен быть в своём замке": "The hero must be in your castle",
  "В этом замке такой отряд не нанять": "This unit cannot be hired in this castle",
  "Нет доступных отрядов. Ждите новой недели": "None available. Wait for the new week",
  "Не хватает золота": "Not enough gold",
  "Не хватает маны": "Not enough mana",
  "У героя не осталось шагов": "The hero has no steps left",
  "Нет свободного замка, куда можно вернуться": "No free castle to return to",
  "Эта постройка недоступна вашей фракции": "Your faction cannot build this",
  "Уже построено": "Already built",
  "Сегодня уже строили": "You have already built today",
  "Этот отряд нельзя улучшить": "This unit cannot be upgraded",
  "Такого отряда нет в армии": "There is no such unit in the army",
  "Этого артефакта нет в рюкзаке": "This artifact is not in the backpack",
  "Слот пуст": "The slot is empty",
  "Нет навыка для выбора": "No skill to choose",
  "Нет такого варианта": "No such option",
  "Вы не в бою": "You are not in a battle",
  "Сейчас ходит противник": "It is the opponent's turn",
  "Бой окончен": "The battle is over",
  "Нет героя, чтобы колдовать": "No hero to cast spells",
  "Герой не знает этого заклинания": "The hero does not know this spell",
  "В этом раунде уже колдовали": "A spell was already cast this round",
  "Нет такого отряда": "No such unit",
  "Выберите вражеский отряд": "Choose an enemy unit",
  "Выберите свой отряд": "Choose one of your units",
  "Неверное действие": "Invalid action",
  "Игра окончена": "The game is over",
  "Нет такого игрока": "No such player",
  "Вы выбыли из игры": "You are out of the game",
  "Так нельзя": "Not allowed",
  "Замок захвачен!": "Castle captured!",
  "Новая неделя! В замке новые войска.": "A new week! New troops in the castle.",
  "Рудник ваш: +500 золота в день": "The mine is yours: +500 gold a day",
  "Гарнизон замка встаёт на защиту вместе с героем!": "The castle garrison joins the hero in defence!",
  "Не хватает ресурсов": "Not enough resources",
  "Нет такого героя": "No such hero",
  "Этот герой разбит и вернётся утром": "This hero was beaten and returns in the morning",
  "У замка нет свободного места": "There is no free tile next to the castle",
  "Рудник ваш: +2 металла в день": "The mine is yours: +2 metal a day",
  "Рудник ваш: +1 кристалл в день": "The mine is yours: +1 crystal a day",
  // match server
  "Слишком много действий, подождите немного": "Too many actions, wait a moment",
  "Неверное сообщение": "Invalid message",
  "Ждём соперника": "Waiting for the opponent",
  "Ошибка сервера": "Server error",
  "Соперник отключился, ждём его возвращения": "Your opponent disconnected, waiting for them to return",
  "Соперник вернулся": "Your opponent is back",
  "Соперник покинул партию. Победа!": "Your opponent left the game. Victory!",
  "Партия уже идёт": "The game has already started",
  "Комната заполнена": "The room is full",
  "Вы уже ждёте соперника в этой комнате": "You are already waiting for an opponent in this room",
  "Неверные параметры входа в комнату": "Invalid room options",
  "Неизвестная карта": "Unknown map",
  "Нужно войти заново": "Please sign in again",
};

function byRuName<T extends string>(table: Record<T, { name: string }>, name: string): T | undefined {
  return (Object.keys(table) as T[]).find((k) => table[k].name === name);
}

function questByRuName(name: string): QuestId | undefined {
  return QUESTS.find((q) => q.name === name)?.id;
}

/** Patterned engine messages: [pattern, English builder]. */
const EN_PATTERNS: readonly [RegExp, (m: RegExpMatchArray) => string | null][] = [
  [/^Построено: (.+)$/, (m) => {
    const id = byRuName(BUILDINGS, m[1] ?? "");
    return id ? `Built: ${EN_BUILDINGS[id].name}` : null;
  }],
  [/^Нужна постройка: (.+)$/, (m) => {
    const id = byRuName(BUILDINGS, m[1] ?? "");
    return id ? `Requires: ${EN_BUILDINGS[id].name}` : null;
  }],
  [/^Навык: (.+) \((.+)\)$/, (m) => {
    const id = byRuName(SKILLS, m[1] ?? "");
    return id ? `Skill: ${EN_SKILLS[id].name} (${EN_SKILLS[id].desc})` : null;
  }],
  [/^В армии не больше (\d+) отрядов$/, (m) => `An army holds at most ${m[1] ?? MAX_ARMY_STACKS} units`],
  [/^Задание выполнено: (.+?)((?:\. \+[\d\s ]+ (?:золота|опыта))*)$/, (m) => {
    const id = questByRuName(m[1] ?? "");
    if (!id) return null;
    const rewards = (m[2] ?? "").replace(/золота/g, "gold").replace(/опыта/g, "exp");
    return `Quest complete: ${EN_QUESTS[id]}${rewards}`;
  }],
  [/^\+([\d\s ]+) золота$/, (m) => `+${(m[1] ?? "").trim()} gold`],
  [/^(.+) захватывает замок!$/, (m) => `${m[1] ?? ""} captures a castle!`],
  [/^(.+) разбит и вернётся в замок завтра с отрядом ополчения\.$/, (m) => `${m[1] ?? ""} is beaten and returns to the castle tomorrow with a militia.`],
  [/^Героев не больше (\d+)$/, (m) => `At most ${m[1] ?? ""} heroes`],
  [/^В таверне нанят герой (.+)\. Он ждёт у замка\.$/, (m) => `${m[1] ?? ""} joins you from the tavern and waits next to the castle.`],
  [/^(.+) вернулся в замок$/, (m) => `${m[1] ?? ""} is back in the castle`],
  [/^Странник: \+([\d\s ]+) золота$/, (m) => `Wanderer: +${(m[1] ?? "").trim()} gold`],
  [/^Странник: \+(\d+) опыта$/, (m) => `Wanderer: +${m[1] ?? ""} experience`],
  [/^До конца миссии дней: (\d+)$/, (m) => `Days left in the mission: ${m[1] ?? ""}`],
  [/^(.+): поражение\. Срок миссии \((\d+) дней\) истёк\.$/, (m) => `${m[1] ?? ""}: defeat. The mission's ${m[2] ?? ""} days are over.`],
  [/^Некромантия: поднято скелетов (\d+)$/, (m) => `Necromancy: ${m[1] ?? ""} skeletons raised`],
  [/^Колодец: \+(\d+) шага, мана восстановлена$/, (m) => `Well: +${m[1] ?? ""} steps, mana restored`],
  [/^(.+) вернулся в замок и снова готов к походу\.$/, (m) => `${m[1] ?? ""} is back in the castle and ready to march.`],
  [/^Без замка! Дней, чтобы отбить замок: (\d+)\.$/, (m) => `No castle! Days left to take one back: ${m[1] ?? ""}.`],
  [/^Последний замок потерян! У вас (\d+) дней, чтобы захватить замок\.$/, (m) => `Your last castle is lost! You have ${m[1] ?? ""} days to capture one.`],
  [/^(.+) повержен! Артефакты достаются победителю\.$/, (m) => `${m[1] ?? ""} is defeated! The winner takes the artifacts.`],
  [/^(.+) артефакт: (.+) \((.*)\)$/, (m) => {
    const id = byRuName(ARTIFACTS, m[2] ?? "");
    if (!id) return null;
    const a = ARTIFACTS[id];
    const rarity = ["Common", "Rare", "Epic", "Legendary"][a.rarity] ?? "";
    return `${rarity} artifact: ${EN_ARTIFACTS[id].name} (${artifactFx(a)})`;
  }],
];

/**
 * A message produced by the engine or the server (Russian) in the current language. Unknown messages
 * (and everything in Russian mode) are returned unchanged.
 */
export function engineText(text: string): string {
  if (!en()) return text;
  const exact = EN_MESSAGES[text];
  if (exact) return exact;
  for (const [re, build] of EN_PATTERNS) {
    const m = re.exec(text);
    if (!m) continue;
    const out = build(m);
    if (out) return out;
  }
  return text;
}
