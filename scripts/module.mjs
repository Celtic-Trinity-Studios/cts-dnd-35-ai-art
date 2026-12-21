/**
 * Private art overlay for CTS 3.5e SRD.
 * Restyles monster portraits and tokens at runtime without changing the public system packs.
 */

import {
  MODULE_ID,
  artForName,
  isReplaceableArt,
} from "./mapping.mjs";

const catalog = {
  byName: {},
  tokens: new Set(),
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

function isActorPack(pack) {
  return pack?.documentName === "Actor" || pack?.metadata?.type === "Actor";
}

function restyleIndex(pack) {
  if (!isActorPack(pack) || !pack.index) return;
  for (const entry of pack.index) {
    const art = lookupArt(entry.name);
    if (art) entry.img = art;
  }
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

function patchCompendiumCollection() {
  const CollectionClass = foundry.documents.collections.CompendiumCollection;
  if (CollectionClass.prototype._ctsAiArtPatched) return;

  const originalGetIndex = CollectionClass.prototype.getIndex;
  CollectionClass.prototype.getIndex = async function getIndex(...args) {
    const index = await originalGetIndex.apply(this, args);
    restyleIndex(this);
    return index;
  };

  const originalGetDocument = CollectionClass.prototype.getDocument;
  CollectionClass.prototype.getDocument = async function getDocument(...args) {
    const doc = await originalGetDocument.apply(this, args);
    return restyleActorDocument(doc);
  };

  const originalGetDocuments = CollectionClass.prototype.getDocuments;
  CollectionClass.prototype.getDocuments = async function getDocuments(...args) {
    const docs = await originalGetDocuments.apply(this, args);
    for (const doc of docs ?? []) restyleActorDocument(doc);
    return docs;
  };

  CollectionClass.prototype._ctsAiArtPatched = true;
}

async function loadCatalog() {
  const response = await fetch(`modules/${MODULE_ID}/art-map.json`);
  if (!response.ok) throw new Error(`CTS AI Art could not load art-map.json (${response.status})`);
  const data = await response.json();
  catalog.byName = data.byName ?? {};
  catalog.tokens = new Set(data.tokens ?? []);
  return data;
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

async function restyleWorld({ notify = true } = {}) {
  if (!game.user?.isGM) return { actors: 0, tokens: 0 };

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
  if (actorUpdates.length) await Actor.updateDocuments(actorUpdates);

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

  if (notify) {
    const key = actorUpdates.length || tokenCount ? "CTSAIART.RestyleWorldDone" : "CTSAIART.RestyleWorldNone";
    ui.notifications.info(localize(key, { actors: actorUpdates.length, tokens: tokenCount }));
  }
  return { actors: actorUpdates.length, tokens: tokenCount };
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
      restyleWorld,
    };
  }
  game.ctsAiArt = module?.api;

  for (const pack of game.packs ?? []) {
    if (!isActorPack(pack)) continue;
    await pack.getIndex();
    restyleIndex(pack);
  }
});

Hooks.on("preCreateActor", (actor, data) => {
  const patch = actorImportPatch(data);
  if (patch) actor.updateSource(patch);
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

async function restyleActorPacks() {
  await ensureCatalog();
  for (const pack of game.packs ?? []) {
    if (!isActorPack(pack)) continue;
    await pack.getIndex();
    restyleIndex(pack);
    for (const doc of pack.contents ?? []) restyleActorDocument(doc);
  }
}

Hooks.once("ready", async () => {
  await restyleActorPacks();
  if (!game.user?.isGM) return;
  if (!game.settings.get(MODULE_ID, "restyleWorldOnReady")) return;
  await restyleWorld({ notify: false });
});

Hooks.on("updateCompendium", () => {
  restyleActorPacks();
});

Hooks.on("ctsDnd35CompendiumChanged", () => {
  restyleActorPacks();
});
