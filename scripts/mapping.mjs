/**
 * Name-to-token resolution for the private CTS 3.5e art module.
 * Kept free of Foundry globals so Node can test it.
 */

import { HL_TOKEN_BY_NAME } from "./hl-names.mjs";
import { HL_EXTRA_TOKEN_BY_NAME } from "./hl-extra-names.mjs";

export const MODULE_ID = "cts-dnd-35-ai-art";
export const ART_ROOT = `modules/${MODULE_ID}/assets/monsters`;

export const MONSTER_TOKEN_ALIASES = {
  azer: "azer-sentinel",
  bugbear: "bugbear-warrior",
  centaur: "centaur-trooper",
  gnoll: "gnoll-warrior",
  goblin: "goblin-warrior",
  hobgoblin: "hobgoblin-warrior",
  kobold: "kobold-warrior",
  merfolk: "merfolk-skirmisher",
  minotaur: "minotaur-of-baphomet",
  sahuagin: "sahuagin-warrior",
  spectre: "specter",
  tyrannosaurus: "tyrannosaurus-rex",
  orca: "killer-whale",
  shrieker: "shrieker-fungus",
  demilich: "lich",
  dog: "mastiff",
  "riding-dog": "mastiff",
  "ogre-mage": "oni",
  grig: "sprite",
  nixie: "sprite",
  leopard: "panther",
  cheetah: "panther",
  monkey: "baboon",
  toad: "frog",
  donkey: "mule",
  wolverine: "badger",
  "dire-wolverine": "giant-badger",
  "dire-badger": "giant-badger",
  "dire-bat": "giant-bat",
  "dire-bear": "brown-bear",
  "dire-boar": "giant-boar",
  "dire-lion": "lion",
  "dire-rat": "giant-rat",
  "dire-shark": "giant-shark",
  "dire-tiger": "saber-toothed-tiger",
  "dire-weasel": "giant-weasel",
  "dire-ape": "giant-ape",
  "legendary-ape": "giant-ape",
  "legendary-bear": "brown-bear",
  "legendary-eagle": "giant-eagle",
  "legendary-horse": "warhorse",
  "legendary-shark": "giant-shark",
  "legendary-tiger": "saber-toothed-tiger",
  "legendary-wolf": "dire-wolf",
  deinonychus: "allosaurus",
  megaraptor: "allosaurus",
  elasmosaurus: "plesiosaurus",
  "squid-giant": "giant-octopus",
  "giant-squid": "giant-octopus",
  "giant-bee": "giant-wasp",
  "giant-bombardier-beetle": "giant-fire-beetle",
  "greater-stone-golem": "stone-golem",
  "mithral-golem": "iron-golem",
  "adamantine-golem": "iron-golem",
  androsphinx: "sphinx-of-valor",
  gynosphinx: "sphinx-of-lore",
  criosphinx: "sphinx-of-wonder",
  hieracosphinx: "sphinx-of-valor",
  "bat-swarm": "swarm-of-bats",
  "rat-swarm": "swarm-of-rats",
  "centipede-swarm": "swarm-of-insects",
  "locust-swarm": "swarm-of-insects",
  "spider-swarm": "swarm-of-insects",
  "hellwasp-swarm": "swarm-of-insects",
  "angel-astral-deva": "deva",
  "astral-deva": "deva",
  "angel-planetar": "planetar",
  "angel-solar": "solar",
  "horse-heavy": "draft-horse",
  "horse-light": "riding-horse",
  "warhorse-heavy": "warhorse",
  "warhorse-light": "warhorse",
  "shark-medium": "reef-shark",
  "shark-large": "hunter-shark",
  "shark-huge": "giant-shark",
  "dark-naga": "spirit-naga",
  "water-naga": "spirit-naga",
  "ha-naga": "spirit-naga",
  annis: "green-hag",
  kapoacinth: "gargoyle",
  scrag: "troll",
  "troll-scrag": "troll",
  "air-mephit": "steam-mephit",
  "water-mephit": "steam-mephit",
  "fire-mephit": "magma-mephit",
  "earth-mephit": "dust-mephit",
  "salt-mephit": "dust-mephit",
  "ooze-mephit": "dust-mephit",
  "elder-black-pudding": "black-pudding",
  "pseudonatural-troll": "troll",
  "flesh-colossus": "flesh-golem",
  "iron-colossus": "iron-golem",
  "stone-colossus": "stone-golem",
  "behemoth-eagle": "giant-eagle",
  "behemoth-gorilla": "giant-ape",
  "devastation-beetle": "giant-fire-beetle",
  "devastation-centipede": "giant-centipede",
  "devastation-scorpion": "giant-scorpion",
  "devastation-spider": "giant-spider",
  squid: "octopus",
  "baleen-whale": "killer-whale",
  "cachalot-whale": "killer-whale",
  "force-dragon": "draconic-spirit",
  "prismatic-dragon": "draconic-spirit",
  "gibbering-orb": "gibbering-mouther",
  "frost-worm": "remorhaz",
  "shocker-lizard": "lizard",
  "hoary-steed": "otherworldly-steed",
  "shadow-mastiff": "death-dog",
  "yeth-hound": "death-dog",
  blue: "goblin-minion",
  nymph: "dryad",
  "greater-barghest": "barghest",
  lavawight: "wight",
  winterwight: "wight",
  "shadow-of-the-void": "shadow",
  allip: "wraith",
  hunefer: "mummy-lord",
  "phantom-fungus": "violet-fungus",
  tendriculos: "shambling-mound",
  "assassin-vine": "awakened-shrub",
  "ruin-swarm": "swarm-of-insects",
  titan: "storm-giant",
  "trumpet-archon": "planetar",
  aasimar: "aasimar-1st-level-warrior",
  dromite: "dromite-1st-level-warrior",
  elan: "elan-1st-level-warrior",
  maenad: "maenad-1st-level-warrior",
  xeph: "xeph-1st-level-warrior",
  "hound-archon-hero": "hound-archon-hero-11th-level-paladin",
  kyton: "chain-devil",
  barbazu: "bearded-devil",
  coure: "coure-eladrin",
  shiradi: "shiradi-eladrin",
  "archon-hound-hero": "hound-archon-hero-11th-level-paladin",
};

const TRUE_DRAGON_COLORS = new Set([
  "black", "blue", "brass", "bronze", "copper",
  "gold", "green", "red", "silver", "white",
]);

const DRAGON_AGE_WORDS = [
  "great wyrm", "mature adult", "young adult", "very young", "very old",
  "wyrmling", "juvenile", "ancient", "adult", "wyrm", "young", "old",
];

function parseDragonLabel(name) {
  const ages = DRAGON_AGE_WORDS.join("|");
  let match = name.match(new RegExp(`^Dragon,\\s+([A-Za-z][A-Za-z-]*)\\s+(${ages})$`, "i"));
  if (match) return { type: match[1].toLowerCase(), age: match[2].toLowerCase() };
  match = name.match(new RegExp(`^([A-Za-z][A-Za-z-]*)\\s+Dragon,\\s*(${ages})$`, "i"));
  if (match) return { type: match[1].toLowerCase(), age: match[2].toLowerCase() };
  match = name.match(/^Dragon,\s+([A-Za-z][A-Za-z-]*)$/i);
  if (match) return { type: match[1].toLowerCase(), age: "" };
  return null;
}

function dragonTokenFor(type, age, tokens) {
  if (TRUE_DRAGON_COLORS.has(type)) {
    let cand;
    if (!age || age === "adult") cand = `adult-${type}-dragon`;
    else if (age === "wyrmling") cand = `${type}-dragon-wyrmling`;
    else if (["very young", "young", "juvenile"].includes(age)) cand = `young-${type}-dragon`;
    else if (["young adult", "mature adult"].includes(age)) cand = `adult-${type}-dragon`;
    else cand = `ancient-${type}-dragon`;
    if (tokens.has(cand)) return cand;
  }
  const typed = `${type}-dragon`;
  return tokens.has(typed) ? typed : null;
}

const SIZE_WORDS = new Set([
  "tiny", "small", "medium", "large", "huge", "gargantuan", "colossal",
]);

const SYSTEM_ART_RE = [
  /^systems\/cts-dnd-35\/assets\/monsters\//i,
  /^systems\/cts-dnd-35\/assets\/compendium\//i,
  /^icons\/svg\//i,
  /^modules\/cts-dnd-35-ai-art\/assets\//i,
];

export function slugifyTokenName(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[\u2019'"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeNameKey(name) {
  return String(name || "").replace(/\s+/g, " ").trim().toLowerCase();
}

export function artPathForSlug(slug) {
  return slug ? `${ART_ROOT}/${slug}.webp` : "";
}

export function lookupMonsterToken(candidate, tokens) {
  if (!candidate || !tokens) return null;
  if (tokens.has(candidate)) return candidate;
  const alias = MONSTER_TOKEN_ALIASES[candidate];
  if (alias && tokens.has(alias)) return alias;
  return null;
}

function cleanName(value) {
  return String(value || "")
    .replace(/[\u2019']/g, "'")
    .replace(/\bgrey\b/gi, "gray")
    .replace(/will[\s-]*o['’]?\s*wisp/gi, "Will-o-Wisp")
    .replace(/\s+/g, " ")
    .trim();
}

function splitParens(value) {
  const extras = [];
  const stripped = cleanName(value).replace(/\s*\(([^)]*)\)/g, (_, inner) => {
    extras.push(cleanName(inner));
    return " ";
  }).replace(/\s+/g, " ").trim();
  return { stripped, extras };
}

function pushName(list, value) {
  const text = cleanName(value);
  if (text) list.push(text);
}

/**
 * Alternate names used by Hero Lab and other local bestiaries.
 * These only rewrite labels; they do not invent art for creatures with no token.
 * @param {string} name
 * @returns {string[]}
 */
export function alternateMonsterNames(name) {
  const original = cleanName(name);
  if (!original) return [];

  const names = [];
  const { stripped, extras } = splitParens(original);
  pushName(names, original);
  pushName(names, stripped);

  const lower = stripped.toLowerCase();
  if (lower.startsWith("celestial ")) pushName(names, stripped.slice(10));
  if (lower.startsWith("fiendish ")) pushName(names, stripped.slice(9));

  const comma = stripped.indexOf(",");
  if (comma !== -1) {
    const head = stripped.slice(0, comma).trim();
    const rest = stripped.slice(comma + 1).trim();
    const headLower = head.toLowerCase();
    const extra = extras[0] || "";
    const extraLower = extra.toLowerCase();

    if (headLower === "dire animal") {
      pushName(names, extra ? `Dire ${extra} ${rest}` : `Dire ${rest}`);
      pushName(names, extra ? `Dire ${rest} ${extra}` : "");
      if (extra) {
        pushName(names, `${extra} ${rest}`);
        pushName(names, `${rest}, ${extra}`);
      }
      pushName(names, rest);
      if (/smilodon/i.test(rest)) pushName(names, "Dire Tiger");
      if (/woolly mammoth|mammoth/i.test(rest)) pushName(names, "Mammoth");
      if (/puma/i.test(rest)) pushName(names, "Panther");
      if (/^snake$/i.test(rest)) pushName(names, "Giant Constrictor Snake");
      if (/^horse$/i.test(rest)) pushName(names, "Warhorse");
    } else if (headLower === "animal") {
      if (extra) {
        pushName(names, `${extra} ${rest}`);
        pushName(names, `${rest}, ${extra}`);
        pushName(names, `${rest} ${extra}`);
      }
      pushName(names, rest);
      if (/^viper$/i.test(rest) && extra) pushName(names, `Snake, ${extra} Viper`);
      if (/^whale$/i.test(rest) && extra) pushName(names, extra === "Orca" ? "Orca" : `${extra} Whale`);
      if (/^shark$/i.test(rest) && extra) pushName(names, `Shark, ${extra}`);
      if (/^horse$/i.test(rest) && extra) pushName(names, `Horse, ${extra}`);
      if (/^warhorse$/i.test(rest) && extra) pushName(names, `Warhorse, ${extra}`);
      if (/^octopus$/i.test(rest) && /^giant$/i.test(extra)) pushName(names, "Giant Octopus");
      if (/^squid$/i.test(rest) && /^giant$/i.test(extra)) pushName(names, "Giant Squid");
      if (/^constrictor snake$/i.test(rest) && /^giant$/i.test(extra)) pushName(names, "Giant Constrictor Snake");
      if (/^crocodile$/i.test(rest) && /^giant$/i.test(extra)) pushName(names, "Giant Crocodile");
      if (/^wardog$/i.test(rest)) pushName(names, "Riding Dog");
      if (/^warpony$/i.test(rest)) pushName(names, "Pony");
      if (/^mastodon$/i.test(rest) || /^grizzly mastodon$/i.test(rest)) pushName(names, "Mammoth");
      if (/^caribou$/i.test(rest)) pushName(names, "Deer");
      if (/giant banded lizard|giant gecko/i.test(rest)) pushName(names, "Giant Lizard");
      if (/^sea snake$/i.test(rest)) pushName(names, extraLower === "huge" || extraLower === "large" ? "Giant Constrictor Snake" : "Constrictor Snake");
      if (extra && !SIZE_WORDS.has(extraLower) && extraLower !== "giant") pushName(names, extra);
    } else if (headLower === "dragon" && TRUE_DRAGON_COLORS.has(rest.toLowerCase())) {
      pushName(names, `${rest} Dragon, Adult`);
      pushName(names, `Adult ${rest} Dragon`);
    } else if (headLower === "elemental") {
      const type = rest.replace(/\s+elemental$/i, "").trim();
      if (["air", "earth", "fire", "water"].includes(type.toLowerCase())) {
        if (extra) pushName(names, `${type} Elemental, ${extra}`);
        pushName(names, `${type} Elemental`);
      }
    } else if (headLower === "vermin") {
      if (extra && /spider/i.test(rest)) pushName(names, `Monstrous Spider, ${extra}`);
      if (extra && /scorpion/i.test(rest)) pushName(names, `Monstrous Scorpion, ${extra}`);
      if (extra && /centipede/i.test(rest)) pushName(names, `Monstrous Centipede, ${extra}`);
      if (extra) pushName(names, `${extra} ${rest}`);
      pushName(names, rest);
    } else if (headLower === "giant") {
      const kind = rest.split("-")[0].trim();
      pushName(names, `${kind} Giant`);
    } else if (headLower === "golem") {
      if (extra) pushName(names, `${extra} ${rest} Golem`);
      pushName(names, `${rest} Golem`);
    } else if (headLower === "devil") {
      pushName(names, rest);
      pushName(names, `${rest} Devil`);
    } else if (headLower === "abomination") {
      pushName(names, rest);
    } else if (headLower === "swarm") {
      pushName(names, `${rest} Swarm`);
      if (/murder of crows|deathraven|raven|crow/i.test(rest)) pushName(names, "Swarm of Ravens");
      if (/bat/i.test(rest)) pushName(names, "Bat Swarm");
      if (/rat/i.test(rest)) pushName(names, "Rat Swarm");
    } else if (headLower === "ooze") {
      if (extra) pushName(names, `${extra} ${rest}`);
      pushName(names, rest);
      if (/^gray$/i.test(rest)) pushName(names, "Gray Ooze");
    } else if (headLower === "dinosaur") {
      pushName(names, rest);
      if (/^plesiosaur$/i.test(rest)) pushName(names, "Plesiosaurus");
    } else if (
      [
        "demon", "genie", "hag", "naga", "sphinx", "nightshade", "inevitable",
        "guardinal", "eladrin", "formian", "fungus", "mephit", "toad",
        "arrowhawk", "tojanida", "salamander",
      ].includes(headLower)
    ) {
      pushName(names, rest);
      if (headLower === "mephit") pushName(names, `${rest} Mephit`);
      if (headLower === "hag") pushName(names, `${rest} Hag`);
      if (headLower === "naga") pushName(names, `${rest} Naga`);
      if (headLower === "formian") pushName(names, `Formian ${rest}`);
      if (headLower === "toad") pushName(names, `${rest} Toad`);
      if (headLower === "arrowhawk") pushName(names, `${rest} Arrowhawk`);
      if (headLower === "tojanida") pushName(names, `${rest} Tojanida`);
      if (headLower === "salamander") pushName(names, `${rest} Salamander`);
    }
  }

  if (/^elemental minion$/i.test(stripped) && extras[0]) {
    pushName(names, `${extras[0]} Elemental`);
  }
  if (/^giant hermit crab$/i.test(stripped)) {
    pushName(names, "Giant Crab");
    pushName(names, "Crab");
  }
  if (/^lamia matriarch$/i.test(stripped)) pushName(names, "Lamia");
  if (/^atropal scion$/i.test(stripped)) pushName(names, "Atropal");
  if (/^leskylor$/i.test(stripped.split(",")[0]) && /three headed/i.test(stripped)) {
    pushName(names, "Three-Headed Sirrush");
  }
  if (/^leskylor$/i.test(stripped.split(",")[0]) && /one headed/i.test(stripped)) {
    pushName(names, "Sirrush");
  }

  const unique = [];
  const seen = new Set([String(name || "").trim().toLowerCase()]);
  for (const item of names) {
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  return unique;
}

/**
 * Resolve a monster row or actor-like object to a token slug.
 * @param {{ name?: string, family?: string }} row
 * @param {Set<string>} tokens
 * @returns {string | null}
 */
function resolveMonsterTokenCore(row, tokens) {
  if (!tokens?.size || !row?.name) return null;
  const name = String(row.name).trim();
  const lower = name.toLowerCase();
  const fam = String(row.family || "").trim();

  const direct = lookupMonsterToken(slugifyTokenName(name), tokens);
  if (direct) return direct;

  const dragonLabel = parseDragonLabel(name);
  if (dragonLabel) {
    const dragonHit = dragonTokenFor(dragonLabel.type, dragonLabel.age, tokens);
    if (dragonHit) return dragonHit;
  }

  const dragonMatch = name.match(/^([A-Za-z]+)\s+Dragon,\s*(.+)$/i);
  if (dragonMatch) {
    const color = dragonMatch[1].toLowerCase();
    const age = dragonMatch[2].toLowerCase().trim();
    if (TRUE_DRAGON_COLORS.has(color)) {
      let cand;
      if (age === "wyrmling") cand = `${color}-dragon-wyrmling`;
      else if (["very young", "young", "juvenile"].includes(age)) cand = `young-${color}-dragon`;
      else if (["young adult", "adult", "mature adult"].includes(age)) cand = `adult-${color}-dragon`;
      else cand = `ancient-${color}-dragon`;
      if (tokens.has(cand)) return cand;
    }
  }

  if (/^snake,.*viper$/i.test(name)) {
    return lookupMonsterToken(/\b(large|huge)\b/i.test(name) ? "giant-venomous-snake" : "venomous-snake", tokens);
  }
  if (lower.startsWith("monstrous spider")) {
    return lookupMonsterToken(/\b(tiny|small)\b/i.test(name) ? "spider" : "giant-spider", tokens);
  }
  if (lower.startsWith("monstrous scorpion")) {
    return lookupMonsterToken(/\b(tiny|small)\b/i.test(name) ? "scorpion" : "giant-scorpion", tokens);
  }
  if (lower.startsWith("monstrous centipede")) {
    return lookupMonsterToken("giant-centipede", tokens);
  }

  if (name.includes(",")) {
    const parts = name.split(",").map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const rev = lookupMonsterToken(slugifyTokenName(`${parts[1]} ${parts[0]}`), tokens);
      if (rev) return rev;
    }
    const head = lookupMonsterToken(slugifyTokenName(parts[0]), tokens);
    if (head) return head;
  }

  if (lower.includes("skeleton")) {
    if (lower.includes("minotaur")) return lookupMonsterToken("minotaur-skeleton", tokens);
    if (lower.includes("horse")) return lookupMonsterToken("warhorse-skeleton", tokens);
    return lookupMonsterToken("skeleton", tokens);
  }
  if (lower.includes("zombie")) {
    if (lower.includes("ogre")) return lookupMonsterToken("ogre-zombie", tokens);
    return lookupMonsterToken("zombie", tokens);
  }

  for (const lyc of ["werebear", "wereboar", "wererat", "weretiger", "werewolf"]) {
    if (lower.includes(lyc)) return lookupMonsterToken(lyc, tokens);
  }

  if (fam) {
    const famHit = lookupMonsterToken(slugifyTokenName(fam), tokens);
    if (famHit) return famHit;
    if (fam.includes(",")) {
      const fp = fam.split(",").map((p) => p.trim()).filter(Boolean);
      if (fp.length >= 2) {
        const frev = lookupMonsterToken(slugifyTokenName(`${fp[1]} ${fp[0]}`), tokens);
        if (frev) return frev;
      }
      const fhead = lookupMonsterToken(slugifyTokenName(fp[0]), tokens);
      if (fhead) return fhead;
    }
  }

  for (const [needle, tok] of [
    ["frost giant", "frost-giant"],
    ["hell hound", "hell-hound"],
    ["half-dragon", "half-dragon"],
    ["vampire", "vampire"],
    ["mummy", "mummy"],
    ["lich", "lich"],
    ["ghost", "ghost"],
  ]) {
    if (lower.includes(needle)) return lookupMonsterToken(tok, tokens);
  }

  return null;
}

/**
 * Resolve a monster row or actor-like object to a token slug.
 * @param {{ name?: string, family?: string }} row
 * @param {Set<string>} tokens
 * @returns {string | null}
 */
export function resolveMonsterToken(row, tokens) {
  const direct = resolveMonsterTokenCore(row, tokens);
  if (direct) return direct;
  if (!row?.name) return null;

  const cleaned = cleanName(row.name);
  if (cleaned && cleaned !== String(row.name).trim()) {
    const cleanedHit = resolveMonsterTokenCore({ name: cleaned, family: row.family }, tokens);
    if (cleanedHit) return cleanedHit;
  }

  const nameKey = normalizeNameKey(row.name);
  const cleanedKey = normalizeNameKey(cleaned);
  const hlSlug = HL_TOKEN_BY_NAME[nameKey]
    || HL_TOKEN_BY_NAME[cleanedKey]
    || HL_EXTRA_TOKEN_BY_NAME[nameKey]
    || HL_EXTRA_TOKEN_BY_NAME[cleanedKey];
  if (hlSlug && tokens.has(hlSlug)) return hlSlug;

  for (const alt of alternateMonsterNames(row.name)) {
    const hit = resolveMonsterTokenCore({ name: alt, family: row.family }, tokens);
    if (hit) return hit;
  }
  return null;
}

export function isReplaceableArt(path) {
  const src = String(path || "").trim();
  if (!src) return true;
  return SYSTEM_ART_RE.some((re) => re.test(src));
}

/**
 * @param {string} name
 * @param {{ byName?: Record<string, string>, tokens?: Set<string> }} catalog
 * @param {{ family?: string }} [extra]
 * @returns {string}
 */
export function artForName(name, catalog, extra = {}) {
  const key = normalizeNameKey(name);
  if (key && catalog?.byName?.[key]) return catalog.byName[key];
  const slug = resolveMonsterToken({ name, family: extra.family }, catalog?.tokens);
  return artPathForSlug(slug);
}

export function itemArtKey(type, name) {
  return `${String(type || "").trim().toLowerCase()}:${normalizeNameKey(name)}`;
}

/**
 * @param {string} name
 * @param {string} type
 * @param {{ itemsByKey?: Record<string, string>, itemsByName?: Record<string, string> }} catalog
 * @returns {string}
 */
export function artForItem(name, type, catalog) {
  const items = catalog?.itemsByKey ?? {};
  if (type) {
    const typed = items[itemArtKey(type, name)];
    if (typed) return typed;
  }
  const key = normalizeNameKey(name);
  if (key && catalog?.itemsByName?.[key]) return catalog.itemsByName[key];
  if (!key) return "";
  for (const fallbackType of ["equipment", "weapon", "armor", "spell", "feat", "class", "feature", "skill"]) {
    const hit = items[itemArtKey(fallbackType, name)];
    if (hit) return hit;
  }
  return "";
}
