import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { artForItem } from "../scripts/mapping.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const moduleRoot = path.resolve(here, "..");
const catalog = JSON.parse(fs.readFileSync(path.join(moduleRoot, "item-map.json"), "utf8"));
const lookup = { itemsByKey: catalog.byKey, itemsByName: catalog.byName };

assert.equal(catalog.counts.class, 53);
assert.equal(catalog.counts.feat, 387);
assert.equal(catalog.counts.feature, 36);
assert.equal(catalog.counts.skill, 52);
assert.ok(catalog.mappedCount >= 3200);
assert.ok(catalog.iconCount >= 1000);

assert.match(artForItem("Wizard", "class", lookup), /modules\/cts-dnd-35-ai-art\/assets\/icons\/.+\.webp$/);
assert.match(artForItem("Fireball", "spell", lookup), /modules\/cts-dnd-35-ai-art\/assets\/icons\/.+\.webp$/);
assert.match(artForItem("Magic Missile", "spell", lookup), /modules\/cts-dnd-35-ai-art\/assets\/icons\/.+\.webp$/);
assert.match(artForItem("Dagger", "weapon", lookup), /modules\/cts-dnd-35-ai-art\/assets\/icons\/.+\.webp$/);
assert.match(artForItem("Chainmail", "armor", lookup), /modules\/cts-dnd-35-ai-art\/assets\/icons\/.+\.webp$/);
assert.match(artForItem("Power Attack", "feat", lookup), /modules\/cts-dnd-35-ai-art\/assets\/icons\/.+\.webp$/);
assert.match(artForItem("Protection, Ring +1", "equipment", lookup), /modules\/cts-dnd-35-ai-art\/assets\/icons\/.+\.webp$/);
assert.match(artForItem("Hide", "skill", lookup), /modules\/cts-dnd-35-ai-art\/assets\/icons\/.+\.webp$/);
assert.match(artForItem("War", "feature", lookup), /modules\/cts-dnd-35-ai-art\/assets\/icons\/.+\.webp$/);

for (const rel of new Set(Object.values(catalog.byKey))) {
  const file = path.join(moduleRoot, rel.replace(/^modules\/cts-dnd-35-ai-art\//, ""));
  assert.equal(fs.existsSync(file), true, `missing ${rel}`);
}

console.log(`item-art.test.mjs: ${catalog.mappedCount} mapped, ${catalog.iconCount} icons`);
