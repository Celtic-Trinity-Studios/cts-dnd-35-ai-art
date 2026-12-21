import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { normalizeNameKey, resolveMonsterToken, slugifyTokenName } from "../scripts/mapping.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const moduleRoot = path.resolve(here, "..");
const packDir = path.join(
  process.env.LOCALAPPDATA || "",
  "FoundryVTT",
  "Data",
  "modules",
  "cts-dnd-35-local-hl",
  "packs",
  "hl-monsters",
);

const AGES = "great wyrm|mature adult|young adult|very young|very old|wyrmling|juvenile|ancient|adult|wyrm|young|old";

async function readHlMonsterNames() {
  const requireFromSystem = createRequire(path.resolve(moduleRoot, "..", "CTS-DND-35", "package.json"));
  const { ClassicLevel } = requireFromSystem("classic-level");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cts-ai-art-hl-"));
  try {
    fs.cpSync(packDir, tmp, { recursive: true });
    const current = path.join(tmp, "CURRENT");
    if (fs.existsSync(current)) fs.writeFileSync(current, fs.readFileSync(current, "utf8").replace(/\r/g, ""));
    const db = new ClassicLevel(tmp, { keyEncoding: "utf8", valueEncoding: "utf8" });
    await db.open();
    const names = [];
    try {
      for await (const [key, value] of db.iterator()) {
        if (!key.startsWith("!actors!")) continue;
        const doc = JSON.parse(value);
        if (doc?.name) names.push(doc.name);
      }
    } finally {
      await db.close();
    }
    return names;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function dragonSlug(name) {
  let match = name.match(new RegExp(`^Dragon,\\s+([A-Za-z][A-Za-z-]*)\\s+(?:${AGES})$`, "i"));
  if (match) return `${slugifyTokenName(match[1])}-dragon`;
  match = name.match(new RegExp(`^([A-Za-z][A-Za-z-]*)\\s+Dragon,\\s*(?:${AGES})$`, "i"));
  if (match) return `${slugifyTokenName(match[1])}-dragon`;
  match = name.match(/^Dragon,\s+([A-Za-z][A-Za-z-]*)$/i);
  if (match) return `${slugifyTokenName(match[1])}-dragon`;
  return null;
}

function baseLabel(name) {
  let text = String(name || "")
    .replace(/[\u2014\u2013]/g, " - ")
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const level = text.match(/^(.*?),\s*\d+(?:st|nd|rd|th)-level\b/i);
  if (level) text = level[1].trim();
  text = text.replace(/,\s*\d+(?:st|nd|rd|th)-level\b.*$/i, "").trim();
  if (/ - /.test(text) && /fighter|cleric|rogue|wizard|barbarian|paladin|scout/i.test(text)) {
    const parts = text.split(" - ");
    const tail = parts[parts.length - 1].replace(/\b(fighter|cleric|rogue|wizard|barbarian|paladin|scout)\b.*$/i, "").trim();
    text = tail || parts[0];
  }
  return text;
}

function skipName(name) {
  return /\b\d+(?:st|nd|rd|th)-level human\b/i.test(name) || /^afflicted\s+\d/i.test(name);
}

const tokens = new Set(
  fs.readdirSync(path.join(moduleRoot, "assets", "monsters"))
    .filter((file) => file.toLowerCase().endsWith(".webp"))
    .map((file) => file.slice(0, -5)),
);
const names = await readHlMonsterNames();
const unmatched = names.filter((name) => !resolveMonsterToken({ name }, tokens));
const prompts = {};
const byName = {};
const skipped = [];

for (const name of unmatched) {
  if (skipName(name)) {
    skipped.push(name);
    continue;
  }
  const dragon = dragonSlug(name);
  const label = dragon ? `${dragon.replace(/-dragon$/, "").replace(/-/g, " ")} dragon` : baseLabel(name);
  const slug = dragon || slugifyTokenName(label);
  if (!slug || tokens.has(slug)) continue;
  byName[normalizeNameKey(name)] = slug;
  if (!prompts[slug]) {
    prompts[slug] = dragon
      ? `a ${label}, a true dragon with wings, horns, scales, claws, and a long tail, full body, centered, no rider, no text`
      : `a ${label}, fantasy creature, full body, centered, dramatic lighting, highly detailed, fully clothed if humanoid, no text`;
  }
}

const out = { byName, prompts };
fs.writeFileSync(path.join(here, "hl-missing-art-extra.json"), `${JSON.stringify(out, null, 2)}\n`);
console.log(`unmatched ${unmatched.length}, skipped ${skipped.length}, names ${Object.keys(byName).length}, slugs ${Object.keys(prompts).length}`);
console.log(Object.keys(prompts).sort().slice(0, 30).join("\n"));
if (skipped.length) console.log(`skipped: ${skipped.slice(0, 12).join(" | ")}`);
