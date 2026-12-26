/**
 * Private art overlay for CTS 3.5e SRD.
 * Restyles monster portraits, tokens, and compendium item icons at runtime
 * without changing the public system packs.
 */

import {
  MODULE_ID,
  artForItem,
  artForName,
  isReplaceableArt,
} from "./mapping.mjs";

const catalog = {
  byName: {},
  tokens: new Set(),
  itemsByKey: {},
  itemsByName: {},
};

let catalogReady = null;

function ensureCatalog() {
  if (!catalogReady) catalogReady = loadCatalog();
  return catalogReady;
}

function localize(key, data) {
  return game.i18n.format(key, data ?? {});
}

function lookupArt(name, extra = {}) {
  return artForName(name, catalog, extra);
}

function lookupItemArt(name, type) {
  return artForItem(name, type, catalog);
}

function isActorPack(pack) {
  return pack?.documentName === "Actor" || pack?.metadata?.type === "Actor";
}

function isItemPack(pack) {
  return pack?.documentName === "Item" || pack?.metadata?.type === "Item";
}

function restyleIndex(pack) {
  if (!pack?.index) return;
  if (isActorPack(pack)) {
    for (const entry of pack.index) {
      const art = lookupArt(entry.name);
      if (art) entry.img = art;
    }
    return;
  }
  if (!isItemPack(pack)) return;
  for (const entry of pack.index) {
    const art = lookupItemArt(entry.name, entry.type);
    if (art) entry.img = art;
  }
}

function applyImgPatch(doc, art) {
  if (!doc || !art) return doc;
  if (!isReplaceableArt(doc.img) || doc.img === art) return doc;
  try {
    doc.updateSource({ img: art });
  } catch (_err) {
    doc.img = art;
  }
  return doc;
}

function restyleActorDocument(actor) {
  if (!actor || actor.documentName !== "Actor") return actor;
  if (actor.type && actor.type !== "npc") return actor;
  const art = lookupArt(actor.name);
  if (!art) return actor;

  const patch = {};
  if (isReplaceableArt(actor.img) && actor.img !== art) patch.img = art;
  const tokenSrc = actor.prototypeToken?.texture?.src;
  if (isReplaceableArt(tokenSrc) && tokenSrc !== art) patch["prototypeToken.texture.src"] = art;
  if (Object.keys(patch).length) {
    try {
      actor.updateSource(patch);
    } catch (_err) {
      if (patch.img) actor.img = patch.img;
    }
  }
  return actor;
}

function restyleItemDocument(item) {
  if (!item || item.documentName !== "Item") return item;
  return applyImgPatch(item, lookupItemArt(item.name, item.type));
}

function restyleDocument(doc) {
  if (!doc) return doc;
  if (doc.documentName === "Actor") return restyleActorDocument(doc);
  if (doc.documentName === "Item") return restyleItemDocument(doc);
  return doc;
}

function patchCompendiumCollection() {
  const CollectionClass = foundry.documents.collections.CompendiumCollection;
  if (CollectionClass.prototype._ctsAiArtPatched) return;

  const originalGetIndex = CollectionClass.prototype.getIndex;
  CollectionClass.prototype.getIndex = async function getIndex(...args) {
    await ensureCatalog();
    const index = await originalGetIndex.apply(this, args);
    restyleIndex(this);
    if (index && index !== this.index) restyleIndex({ documentName: this.documentName, metadata: this.metadata, index });
    return index;
  };

  const originalGetDocument = CollectionClass.prototype.getDocument;
  CollectionClass.prototype.getDocument = async function getDocument(...args) {
    await ensureCatalog();
    const doc = await originalGetDocument.apply(this, args);
    return restyleDocument(doc);
  };

  const originalGetDocuments = CollectionClass.prototype.getDocuments;
  CollectionClass.prototype.getDocuments = async function getDocuments(...args) {
    await ensureCatalog();
    const docs = await originalGetDocuments.apply(this, args);
    for (const doc of docs ?? []) restyleDocument(doc);
    return docs;
  };

  CollectionClass.prototype._ctsAiArtPatched = true;
}

function catalogUrl(file) {
  const version = game?.modules?.get?.(MODULE_ID)?.version || "dev";
  return `modules/${MODULE_ID}/${file}?v=${encodeURIComponent(version)}&t=${Date.now()}`;
}

async function loadCatalog() {
  const response = await fetch(catalogUrl("art-map.json"), { cache: "no-store" });
  if (!response.ok) throw new Error(`CTS AI Art could not load art-map.json (${response.status})`);
  const data = await response.json();
  catalog.byName = data.byName ?? {};
  catalog.tokens = new Set(data.tokens ?? []);

  const itemResponse = await fetch(catalogUrl("item-map.json"), { cache: "no-store" });
  if (!itemResponse.ok) throw new Error(`CTS AI Art could not load item-map.json (${itemResponse.status})`);
  const items = await itemResponse.json();
  catalog.itemsByKey = items.byKey ?? {};
  catalog.itemsByName = items.byName ?? {};
  data.items = items;
  return data;
}

function refreshSearchIndex() {
  Hooks.callAll("ctsDnd35CompendiumChanged");
}

function actorImportPatch(data) {
  if (!data || (data.type && data.type !== "npc")) return null;
  const art = lookupArt(data.name);
  if (!art) return null;
  const patch = {};
  if (isReplaceableArt(data.img)) patch.img = art;
  const tokenSrc = foundry.utils.getProperty(data, "prototypeToken.texture.src");
  if (isReplaceableArt(tokenSrc)) patch["prototypeToken.texture.src"] = art;
  return Object.keys(patch).length ? patch : null;
}

function itemImportPatch(data) {
  if (!data?.name) return null;
  const art = lookupItemArt(data.name, data.type);
  if (!art || !isReplaceableArt(data.img) || data.img === art) return null;
  return { img: art };
}

async function restyleWorld({ notify = true } = {}) {
  if (!game.user?.isGM) return { actors: 0, tokens: 0, items: 0 };

  const actorUpdates = [];
  for (const actor of game.actors ?? []) {
    if (actor.type !== "npc") continue;
    const art = lookupArt(actor.name);
    if (!art) continue;
    const patch = { _id: actor.id };
    if (isReplaceableArt(actor.img) && actor.img !== art) patch.img = art;
    const tokenSrc = actor.prototypeToken?.texture?.src;
    if (isReplaceableArt(tokenSrc) && tokenSrc !== art) patch["prototypeToken.texture.src"] = art;
    if (Object.keys(patch).length > 1) actorUpdates.push(patch);
  }
  if (actorUpdates.length) {
    try {
      await Actor.updateDocuments(actorUpdates);
    } catch (err) {
      console.warn("CTS AI Art | Unable to restyle world actors.", err);
    }
  }

  let tokenCount = 0;
  for (const scene of game.scenes ?? []) {
    const tokenUpdates = [];
    for (const token of scene.tokens ?? []) {
      const actor = token.actor;
      if (actor && actor.type !== "npc") continue;
      const art = lookupArt(actor?.name || token.name);
      if (!art) continue;
      if (!isReplaceableArt(token.texture?.src) || token.texture?.src === art) continue;
      tokenUpdates.push({ _id: token.id, "texture.src": art });
    }
    if (tokenUpdates.length) {
      await scene.updateEmbeddedDocuments("Token", tokenUpdates);
      tokenCount += tokenUpdates.length;
    }
  }

  const worldItemUpdates = [];
  for (const item of game.items ?? []) {
    const art = lookupItemArt(item.name, item.type);
    if (!art || !isReplaceableArt(item.img) || item.img === art) continue;
    worldItemUpdates.push({ _id: item.id, img: art });
  }
  if (worldItemUpdates.length) {
    try {
      await Item.updateDocuments(worldItemUpdates);
    } catch (err) {
      console.warn("CTS AI Art | Unable to restyle world items.", err);
    }
  }

  let embeddedItemCount = 0;
  for (const actor of game.actors ?? []) {
    const itemUpdates = [];
    for (const item of actor.items ?? []) {
      const art = lookupItemArt(item.name, item.type);
      if (!art || !isReplaceableArt(item.img) || item.img === art) continue;
      itemUpdates.push({ _id: item.id, img: art });
    }
    if (itemUpdates.length) {
      try {
        await actor.updateEmbeddedDocuments("Item", itemUpdates);
        embeddedItemCount += itemUpdates.length;
      } catch (err) {
        console.warn(`CTS AI Art | Unable to restyle items on ${actor.name}.`, err);
      }
    }
  }

  const itemCount = worldItemUpdates.length + embeddedItemCount;
  if (notify) {
    const key = actorUpdates.length || tokenCount || itemCount ? "CTSAIART.RestyleWorldDone" : "CTSAIART.RestyleWorldNone";
    ui.notifications.info(localize(key, { actors: actorUpdates.length, tokens: tokenCount, items: itemCount }));
  }
  return { actors: actorUpdates.length, tokens: tokenCount, items: itemCount };
}

class RestyleWorldMenu extends foundry.appv1.api.FormApplication {
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "cts-ai-art-restyle",
      title: game.i18n.localize("CTSAIART.RestyleWorld.Name"),
      template: `modules/${MODULE_ID}/templates/restyle.hbs`,
      width: 420,
    });
  }

  async _updateObject() {
    await restyleWorld();
  }
}

Hooks.once("init", async () => {
  const load = foundry.applications?.handlebars?.loadTemplates ?? globalThis.loadTemplates;
  await load([`modules/${MODULE_ID}/templates/restyle.hbs`]);

  game.settings.registerMenu(MODULE_ID, "restyleWorldMenu", {
    name: "CTSAIART.RestyleWorld.Name",
    hint: "CTSAIART.RestyleWorld.Hint",
    label: "CTSAIART.RestyleWorld.Label",
    icon: "fas fa-image",
    type: RestyleWorldMenu,
    restricted: true,
  });

  game.settings.register(MODULE_ID, "restyleWorldOnReady", {
    name: "CTSAIART.RestyleWorld.AutoName",
    hint: "CTSAIART.RestyleWorld.AutoHint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
  });

  patchCompendiumCollection();
  ensureCatalog();
});

Hooks.once("setup", async () => {
  const data = await ensureCatalog();
  const module = game.modules.get(MODULE_ID);
  if (module) {
    module.api = {
      catalog: data,
      lookupArt,
      lookupItemArt,
      restyleWorld,
    };
  }
  game.ctsAiArt = module?.api;

  for (const pack of game.packs ?? []) {
    if (!isActorPack(pack) && !isItemPack(pack)) continue;
    await pack.getIndex();
    restyleIndex(pack);
  }
});

Hooks.on("preCreateActor", (actor, data) => {
  const patch = actorImportPatch(data);
  if (patch) actor.updateSource(patch);
});

Hooks.on("preCreateItem", (item, data) => {
  const patch = itemImportPatch(data);
  if (patch) item.updateSource(patch);
});

Hooks.on("preCreateToken", (token, data) => {
  const actor = token.actor;
  if (actor && actor.type !== "npc") return;
  const art = lookupArt(actor?.name || data.name || token.name);
  if (!art) return;
  const current = data.texture?.src || token.texture?.src;
  if (isReplaceableArt(current) && current !== art) {
    token.updateSource({ "texture.src": art });
  }
});

async function restylePacks() {
  await ensureCatalog();
  for (const pack of game.packs ?? []) {
    if (!isActorPack(pack) && !isItemPack(pack)) continue;
    await pack.getIndex();
    restyleIndex(pack);
    for (const doc of pack.contents ?? []) restyleDocument(doc);
  }
}

let restyleTimer = 0;
let restyleInFlight = null;
let restyleQueued = false;

function importInProgress() {
  return game?.ctsDnd35Importing === true;
}

async function runRestylePacks() {
  if (importInProgress()) {
    restyleQueued = true;
    return;
  }
  if (restyleInFlight) {
    restyleQueued = true;
    return restyleInFlight;
  }
  restyleInFlight = (async () => {
    try {
      await restylePacks();
    } catch (err) {
      console.warn("CTS AI Art | Unable to restyle compendium packs.", err);
    } finally {
      restyleInFlight = null;
      if (restyleQueued && !importInProgress()) {
        restyleQueued = false;
        scheduleRestylePacks();
      }
    }
  })();
  return restyleInFlight;
}

function scheduleRestylePacks() {
  if (importInProgress()) {
    restyleQueued = true;
    return;
  }
  clearTimeout(restyleTimer);
  restyleTimer = setTimeout(() => {
    void runRestylePacks();
  }, 400);
}

Hooks.once("ready", async () => {
  await restylePacks();
  refreshSearchIndex();
  if (!game.user?.isGM) return;
  if (!game.settings.get(MODULE_ID, "restyleWorldOnReady")) return;
  await restyleWorld({ notify: false });
});

Hooks.on("updateCompendium", () => {
  scheduleRestylePacks();
});

Hooks.on("ctsDnd35CompendiumChanged", () => {
  scheduleRestylePacks();
});
