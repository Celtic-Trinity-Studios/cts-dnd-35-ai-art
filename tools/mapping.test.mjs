import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  artForName,
  isReplaceableArt,
  resolveMonsterToken,
} from "../scripts/mapping.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const moduleRoot = path.resolve(here, "..");
const catalog = JSON.parse(fs.readFileSync(path.join(moduleRoot, "art-map.json"), "utf8"));
const tokens = new Set(catalog.tokens);

assert.equal(tokens.size, 1039);
assert.equal(catalog.mappedCount, 681);
assert.equal(catalog.unmatchedCount, 0);
assert.equal(catalog.hlMappedCount, 657);
assert.equal(catalog.hlUnmatchedCount, 0);
assert.equal(catalog.tokenCount, 1039);

assert.equal(resolveMonsterToken({ name: "Aboleth" }, tokens), "aboleth");
assert.equal(resolveMonsterToken({ name: "Goblin" }, tokens), "goblin-warrior");
assert.equal(resolveMonsterToken({ name: "Red Dragon, Adult" }, tokens), "adult-red-dragon");
assert.equal(resolveMonsterToken({ name: "Red Dragon, Very Young" }, tokens), "young-red-dragon");
assert.equal(resolveMonsterToken({ name: "Bear, Black" }, tokens), "black-bear");
assert.equal(resolveMonsterToken({ name: "Aasimar, 1st-Level Warrior" }, tokens), "aasimar-1st-level-warrior");
assert.equal(resolveMonsterToken({ name: "Aasimar" }, tokens), "aasimar-1st-level-warrior");
assert.equal(resolveMonsterToken({ name: "Unbodied" }, tokens), "unbodied");
assert.equal(artForName("Aboleth", { byName: catalog.byName, tokens }), "modules/cts-dnd-35-ai-art/assets/monsters/aboleth.webp");

assert.equal(resolveMonsterToken({ name: "Demon, Babau" }, tokens), "babau");
assert.equal(resolveMonsterToken({ name: "Animal, Ape" }, tokens), "ape");
assert.equal(resolveMonsterToken({ name: "Animal, Bear (Black)" }, tokens), "black-bear");
assert.equal(resolveMonsterToken({ name: "Animal, Constrictor Snake (Giant)" }, tokens), "giant-constrictor-snake");
assert.equal(resolveMonsterToken({ name: "Dragon, Red" }, tokens), "adult-red-dragon");
assert.equal(resolveMonsterToken({ name: "Dragon, Blue Old" }, tokens), "ancient-blue-dragon");
assert.equal(resolveMonsterToken({ name: "Dragon, Red Wyrmling" }, tokens), "red-dragon-wyrmling");
assert.equal(resolveMonsterToken({ name: "Dragon, Deep Young" }, tokens), "deep-dragon");
assert.equal(resolveMonsterToken({ name: "Barbazu (Bearded Devil)" }, tokens), "bearded-devil");
assert.equal(resolveMonsterToken({ name: "Kyton (Chain Devil)" }, tokens), "chain-devil");
assert.equal(resolveMonsterToken({ name: "Elemental, Fire (Large)" }, tokens), "fire-elemental");
assert.equal(resolveMonsterToken({ name: "Vermin, Hunting Spider (Large)" }, tokens), "giant-spider");
assert.equal(resolveMonsterToken({ name: "Vermin, Scorpion (Huge)" }, tokens), "giant-scorpion");
assert.equal(resolveMonsterToken({ name: "Dire Animal, Ape" }, tokens), "giant-ape");
assert.equal(resolveMonsterToken({ name: "Dire Animal, Wolf" }, tokens), "dire-wolf");
assert.equal(resolveMonsterToken({ name: "Dire Animal, Eagle" }, tokens), "eagle");
assert.equal(resolveMonsterToken({ name: "Abomination, Infernal" }, tokens), "infernal");
assert.equal(resolveMonsterToken({ name: "Giant Hermit Crab" }, tokens), "giant-crab");
assert.equal(resolveMonsterToken({ name: "Grey Render" }, tokens), "gray-render");
assert.equal(resolveMonsterToken({ name: "Devil, Pit Fiend" }, tokens), "pit-fiend");
assert.equal(resolveMonsterToken({ name: "Slaad, Blue" }, tokens), "blue-slaad");
assert.equal(resolveMonsterToken({ name: "Archon, Owl" }, tokens), "owl-archon");
assert.equal(resolveMonsterToken({ name: "Dragon, Shadow" }, tokens), "shadow-dragon");
assert.equal(resolveMonsterToken({ name: "Myconid (Guard)" }, tokens), "myconid");
assert.equal(resolveMonsterToken({ name: "Mind Flayer" }, tokens), "mind-flayer");
assert.equal(resolveMonsterToken({ name: "Beholder" }, tokens), "beholder");
assert.equal(resolveMonsterToken({ name: "Coure" }, tokens), "coure-eladrin");
assert.equal(artForName("Demon, Babau", { byName: catalog.byName, tokens }), "modules/cts-dnd-35-ai-art/assets/monsters/babau.webp");

assert.equal(isReplaceableArt("systems/cts-dnd-35/assets/monsters/squid-head.svg"), true);
assert.equal(isReplaceableArt("systems/cts-dnd-35/assets/compendium/srd-monsters.png"), true);
assert.equal(isReplaceableArt("worlds/test/portraits/my-goblin.webp"), false);

for (const slug of tokens) {
  const file = path.join(moduleRoot, "assets", "monsters", `${slug}.webp`);
  assert.equal(fs.existsSync(file), true, `missing ${slug}.webp`);
}

console.log(`mapping.test.mjs: ${catalog.mappedCount} mapped, ${catalog.unmatchedCount} unmatched, ${tokens.size} tokens`);
