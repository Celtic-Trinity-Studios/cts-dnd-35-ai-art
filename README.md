# CTS 3.5e Private AI Art

Private table module for **[CTS 3.5e SRD](https://github.com/Celtic-Trinity-Studios/CTS-DND-35)**. It restores illustrated monster portraits and tokens that were removed from the public system, and fills remaining SRD and Hero Lab creatures with private AI-generated tokens.

This package is for Celtic Trinity Studios tables only. It is not on the public Foundry package directory.

## What it does

- Shows illustrated art in **3.5e SRD Bestiary**, the local Hero Lab bestiary, imported **3.5e Bestiary** packs, and matching local NPC compendiums
- Gives newly imported monsters the illustrated portrait and token
- Optionally restyles world NPCs and placed tokens that still use the public system icons
- Leaves custom portraits alone
- Covers all 681 SRD monsters with private tokens
- Reuses tokens for Hero Lab monsters whose names match an existing portrait (for example `Demon, Babau` or `Animal, Bear (Black)`)

**Current catalog (from `art-map.json`):** 1039 token images, 681 SRD names mapped, 657 Hero Lab names mapped from the local HL pack at build time.

Spells, feats, equipment, and magic items keep the pictures already in the system. This pack only restores and extends monster art.

## Install

Requires the **[CTS 3.5e SRD](https://github.com/Celtic-Trinity-Studios/CTS-DND-35)** system (manifest install works the same way).

1. In Foundry, open **Add-on Modules** → **Install Module**.
2. Paste the manifest URL:

   `https://github.com/Celtic-Trinity-Studios/cts-dnd-35-ai-art/releases/latest/download/module.json`

3. Install and enable **CTS 3.5e Private AI Art** in your world (CTS 3.5e system).
4. Reload the world. Open the SRD bestiary and drag a monster onto a scene.

**Manual install:** copy this folder to `Data/modules/cts-dnd-35-ai-art`.

A GM can run `game.ctsAiArt.restyleWorld()` to update existing world monsters that still use default system icons.

## Develop

```bash
node tools/build-map.mjs    # regenerate art-map.json from assets + HL pack
node tools/mapping.test.mjs # mapping assertions
```

Set `HL_MONSTER_PACK` if your Hero Lab compendium lives outside the default Foundry data path.

## Credits

- Dread Menagerie token artwork, released as CC0
- TooManyTokens artwork by IsThisMyRealName
- Private AI-generated tokens for SRD and Hero Lab monsters that had no illustrated art in this module