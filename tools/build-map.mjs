import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import {
  artPathForSlug,
  normalizeNameKey,
  resolveMonsterToken,
} from "../scripts/mapping.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const moduleRoot = path.resolve(here, "..");
const tokenDir = path.join(moduleRoot, "assets", "monsters");
const rawPath = path.resolve(moduleRoot, "..", "CTS-DND-35", "srd-source", "raw_monsters.json");
const defaultHlPack = path.join(
  process.env.LOCALAPPDATA || "",
  "FoundryVTT",
  "Data",
  "modules",
  "cts-dnd-35-local-hl",
  "packs",
  "hl-monsters",
);

function readRawMonsters(filePath) {
  let text = fs.readFileSync(filePath, "utf16le");
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  return JSON.parse(text);
}

async function readHlMonsterNames(packDir) {
  if (!packDir || !fs.existsSync(packDir)) return [];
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

const tokens = new Set(
  fs.readdirSync(tokenDir)
    .filter((file) => file.toLowerCase().endsWith(".webp"))
    .map((file) => file.slice(0, -5)),
);

const monsters = readRawMonsters(rawPath);
const byName = {};
const unmatched = [];

for (const row of monsters) {
  const slug = resolveMonsterToken(row, tokens);
  const key = normalizeNameKey(row.name);
  if (!key) continue;
  if (slug) byName[key] = artPathForSlug(slug);
  else unmatched.push(row.name);
}

const srdMappedCount = Object.keys(byName).length;
const hlNames = await readHlMonsterNames(process.env.HL_MONSTER_PACK || defaultHlPack);
const hlUnmatched = [];
let hlMappedCount = 0;

for (const name of hlNames) {
  const slug = resolveMonsterToken({ name }, tokens);
  const key = normalizeNameKey(name);
  if (!key) continue;
  if (slug) {
    byName[key] = artPathForSlug(slug);
    hlMappedCount += 1;
  } else {
    hlUnmatched.push(name);
  }
}

const catalog = {
  generatedFrom: "CTS-DND-35/srd-source/raw_monsters.json",
  tokenCount: tokens.size,
  mappedCount: srdMappedCount,
  unmatchedCount: unmatched.length,
  hlMappedCount,
  hlUnmatchedCount: hlUnmatched.length,
  tokens: [...tokens].sort(),
  byName,
};

fs.writeFileSync(path.join(moduleRoot, "art-map.json"), `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Mapped ${catalog.mappedCount}/${monsters.length} SRD monsters to ${tokens.size} tokens.`);
if (hlNames.length) {
  console.log(`Mapped ${hlMappedCount}/${hlNames.length} Hero Lab monsters using existing art.`);
}
if (unmatched.length) {
  console.log(`Unmatched SRD (${unmatched.length}):`);
  for (const name of unmatched) console.log(`  ${name}`);
}
if (hlUnmatched.length) {
  console.log(`Hero Lab names with no existing token (${hlUnmatched.length}).`);
}
