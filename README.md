# CTS 3.5e Private AI Art

Table module for **[CTS 3.5e SRD](https://github.com/Celtic-Trinity-Studios/CTS-DND-35)**. It restores illustrated monster portraits and tokens, and gives classes, spells, feats, equipment, magic items, domains, and skills distinct icons.

This package is for Celtic Trinity Studios tables. It is not on the public Foundry package directory.

## What it does

- Shows illustrated art in **3.5e SRD Bestiary**, the local Hero Lab bestiary, imported **3.5e Bestiary** packs, and matching local NPC compendiums
- Gives newly imported monsters the illustrated portrait and token
- Replaces the shared public compendium pictures on classes, spells, powers, feats, equipment, magic items, domains, and skills
- Optionally restyles world NPCs, placed tokens, and items that still use the public system icons
- Leaves custom portraits and item art alone
- Covers all 681 SRD monsters with private tokens
- Reuses tokens for Hero Lab monsters whose names match an existing portrait (for example `Demon, Babau` or `Animal, Bear (Black)`)

**Current catalog:** 1039 monster tokens, 681 SRD names mapped, 657 Hero Lab names mapped. Item art maps 3200 class, spell, feat, equipment, domain, and skill names onto fantasy RPG icons.

## Install

Requires the **[CTS 3.5e SRD](https://github.com/Celtic-Trinity-Studios/CTS-DND-35)** system.

1. In Foundry, open **Add-on Modules** → **Install Module**.
2. Paste the manifest URL:

   `https://github.com/Celtic-Trinity-Studios/cts-dnd-35-ai-art/releases/latest/download/module.json`

3. Install and enable **CTS 3.5e Private AI Art** in your world (CTS 3.5e system).
4. Reload the world. Open a bestiary or item compendium and drag an entry onto a scene or sheet.

**Manual install:** copy this folder to `Data/modules/cts-dnd-35-ai-art`.

A GM can run `game.ctsAiArt.restyleWorld()` to update existing world monsters and items that still use default system icons.

## Develop

```bash
node tools/build-map.mjs       # regenerate art-map.json from monster tokens + HL pack
python tools/build-item-art.py # regenerate item-map.json from the local icon packs
node tools/mapping.test.mjs
node tools/item-art.test.mjs
```

Set `HL_MONSTER_PACK` if your Hero Lab compendium lives outside the default Foundry data path.

Item icons are built from the CraftPix Fantasy RPG Icons packs and the 6000 Fantasy Icons pack. Official book illustrations are not included.

## Credits

- Dread Menagerie token artwork, released as CC0
- TooManyTokens artwork by IsThisMyRealName
- Private AI-generated tokens for SRD and Hero Lab monsters that had no illustrated art in this module
- CraftPix Fantasy RPG Icons packs
- 6000 Fantasy Icons pack
