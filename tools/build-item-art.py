"""Build item/class/spell icons for the CTS 3.5e art override module.

Sources:
- CraftPix Fantasy RPG Icons Pack parts 1-4
- 6000FantasyIcons.zip

dndtools book illustrations are intentionally skipped: they are official D&D art
and are not redistributed in this public module.
"""

from __future__ import annotations

import hashlib
import io
import json
import re
import zipfile
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
MODULE_ROOT = HERE.parent
SRD = MODULE_ROOT.parent / "CTS-DND-35" / "srd-source"
DOWNLOADS = Path(r"C:\Users\Draco\Downloads")
ICON_DIR = MODULE_ROOT / "assets" / "icons"
MAP_PATH = MODULE_ROOT / "item-map.json"

ZIPS = [
    DOWNLOADS / "craftpix-fantasy-rpg-icons-pack-part-1.zip",
    DOWNLOADS / "craftpix-fantasy-rpg-icons-pack-part-2.zip",
    DOWNLOADS / "craftpix-fantasy-rpg-icons-pack-part-3.zip",
    DOWNLOADS / "craftpix-fantasy-rpg-icons-pack-part-4.zip",
    DOWNLOADS / "6000FantasyIcons.zip",
]

ICON_ROOT = "modules/cts-dnd-35-ai-art/assets/icons"


def load_json(path: Path):
    raw = path.read_bytes()
    if raw.startswith(b"\xff\xfe") or raw.startswith(b"\xfe\xff"):
        text = raw.decode("utf-16")
    else:
        text = raw.decode("utf-8")
    if text.startswith("\ufeff"):
        text = text[1:]
    return json.loads(text)


def normalize_name_key(name: str) -> str:
    return re.sub(r"\s+", " ", str(name or "")).strip().lower()


def item_key(doc_type: str, name: str) -> str:
    return f"{str(doc_type or '').strip().lower()}:{normalize_name_key(name)}"


def stable_index(key: str, size: int) -> int:
    digest = hashlib.md5(key.encode("utf-8")).hexdigest()
    return int(digest, 16) % size


class IconLibrary:
    def __init__(self):
        self.entries: list[tuple[zipfile.ZipFile, str]] = []
        self.zips: list[zipfile.ZipFile] = []
        self.converted: dict[str, str] = {}

    def open(self):
        for path in ZIPS:
            if not path.exists():
                raise FileNotFoundError(path)
            zf = zipfile.ZipFile(path)
            self.zips.append(zf)
            for name in zf.namelist():
                if name.lower().endswith(".png"):
                    self.entries.append((zf, name.replace("\\", "/")))

    def close(self):
        for zf in self.zips:
            zf.close()

    def pool(self, *needles: str, prefer_background: bool = True) -> list[tuple[zipfile.ZipFile, str]]:
        needles_l = [n.lower() for n in needles]
        hits = []
        for zf, name in self.entries:
            low = name.lower()
            if all(n in low for n in needles_l):
                hits.append((zf, name))
        if prefer_background:
            bg = [h for h in hits if "/background/" in h[1].lower() or "/png/" in h[1].lower() or "withbackground" in h[1].lower()]
            if bg:
                hits = bg
        hits.sort(key=lambda item: item[1].lower())
        return hits

    def convert(self, zf: zipfile.ZipFile, entry: str) -> str:
        cache_key = f"{zf.filename}|{entry}"
        if cache_key in self.converted:
            return self.converted[cache_key]
        data = zf.read(entry)
        image = Image.open(io.BytesIO(data)).convert("RGBA")
        image.thumbnail((128, 128), Image.Resampling.LANCZOS)
        digest = hashlib.sha1(cache_key.encode("utf-8")).hexdigest()[:12]
        out_name = f"{digest}.webp"
        ICON_DIR.mkdir(parents=True, exist_ok=True)
        image.save(ICON_DIR / out_name, "WEBP", quality=82, method=4)
        rel = f"{ICON_ROOT}/{out_name}"
        self.converted[cache_key] = rel
        return rel


def pick(lib: IconLibrary, pool: list, key: str) -> str:
    if not pool:
        raise RuntimeError(f"empty icon pool for {key}")
    zf, entry = pool[stable_index(key, len(pool))]
    return lib.convert(zf, entry)


def first_pool(lib: IconLibrary, specs: list[tuple], fallback: list) -> list:
    for spec in specs:
        pool = lib.pool(*spec)
        if pool:
            return pool
    return fallback


CLASS_PORTRAITS = {
    "barbarian": ("BoldWarrior", "Viking", "Warrior"),
    "bard": ("Human_12", "Human_08"),
    "cleric": ("Prophet", "Human_20"),
    "druid": ("Shaman", "Witch"),
    "fighter": ("Knight_Man", "Footman", "Warrior"),
    "monk": ("Human_30", "Human_18"),
    "paladin": ("Knight_Man3", "Knight2_Man"),
    "ranger": ("Archer_woman", "VilageArcher_woman"),
    "rogue": ("Assassin", "Robber"),
    "sorcerer": ("ElfMage", "FrostMage"),
    "wizard": ("Magicians_Apprentice", "Human_46_sage", "FrostMage"),
    "adept": ("Witch", "Cultist"),
    "aristocrat": ("Duke", "Queen", "Princess"),
    "commoner": ("Human_04", "Homeless"),
    "expert": ("Merchant", "researcher"),
    "warrior": ("Footman", "Guard"),
    "arcane archer": ("Archer_woman", "Crossbowman"),
    "arcane trickster": ("Assassin", "ElfMage"),
    "archmage": ("Human_46_sage", "FrostMage"),
    "assassin": ("Assassin",),
    "blackguard": ("DarkLord", "Knight_Man"),
    "dragon disciple": ("Monster_DragonWarrior", "ElfMage"),
    "duelist": ("Knight_Man", "Knight2_Man"),
    "dwarven defender": ("Dwarf", "MadDwarf"),
    "eldritch knight": ("Knight_Man", "ElfWarrior"),
    "hierophant": ("Prophet",),
    "horizon walker": ("Viking", "Archer_woman"),
    "loremaster": ("Human_46_sage", "researcher"),
    "mystic theurge": ("Prophet", "Human_46_sage"),
    "shadowdancer": ("Assassin", "Robber2"),
    "thaumaturgist": ("Cultist", "Prophet"),
    "psion": ("Human_46_sage", "Witch"),
    "psychic warrior": ("Warrior", "Human_46_sage"),
    "soulknife": ("Assassin",),
    "wilder": ("Witch",),
}

SPELL_SCHOOL_PACKS = {
    "abjuration": ("Buff Skill Icons",),
    "conjuration": ("Summoner Skill Icons",),
    "divination": ("Illusionist Skill Icons",),
    "enchantment": ("Debuff Skill Icons", "Buff Skill Icons"),
    "evocation": ("Lightning Mage Skill Icons", "Magician Skill Icons"),
    "illusion": ("Illusionist Skill Icons",),
    "necromancy": ("Undead Skill Icons", "Blood Mage Skill Icons"),
    "transmutation": ("Alchemist Skill Icons",),
    "universal": ("Magician Skill Icons",),
}

POWER_PACKS = {
    "psychometabolism": ("Monk Skill Icons", "Buff Skill Icons"),
    "clairsentience": ("Illusionist Skill Icons",),
    "telepathy": ("Debuff Skill Icons", "Bard Skill Icons"),
    "psychoportation": ("Aeromancer Skill Icons",),
    "metacreativity": ("Magician Skill Icons",),
    "psychokinesis": ("Pyromancer Skill Icons", "Lightning Mage Skill Icons"),
}

FEAT_TYPE_PACKS = {
    "metamagic": ("Magician Skill Icons",),
    "item creation": ("Alchemist Skill Icons", "Blacksmith Skill Icons"),
    "fighter": ("Warrior Skill Icons", "Swordman Skill Icons"),
    "divine": ("Priest Skill Icons", "Paladin Skill Icons"),
    "psionic": ("Illusionist Skill Icons",),
    "wild": ("Druid Skill Icons", "Werewolf Skill Icons"),
    "general": ("Warrior Skill Icons", "Thief Skill Icons", "Archer Skill Icons"),
}

DOMAIN_PACKS = {
    "air": ("Aeromancer Skill Icons",),
    "animal": ("Druid Skill Icons",),
    "chaos": ("Warlock Skill Icons",),
    "death": ("Undead Skill Icons", "Death Attribute Icons"),
    "destruction": ("Pyromancer Skill Icons",),
    "earth": ("Druid Skill Icons",),
    "evil": ("Demon Skill Icons 1", "Warlock Skill Icons"),
    "fire": ("Pyromancer Skill Icons",),
    "good": ("Paladin Skill Icons", "Priest Skill Icons"),
    "healing": ("Priest Skill Icons", "Buff Skill Icons"),
    "knowledge": ("Magician Skill Icons", "Book Icons"),
    "law": ("Paladin Skill Icons",),
    "luck": ("Fairy Skill Icons",),
    "magic": ("Magician Skill Icons",),
    "plant": ("Druid Skill Icons",),
    "protection": ("Paladin Skill Icons", "Buff Skill Icons"),
    "strength": ("Warrior Skill Icons", "Berserker Skill Icons"),
    "sun": ("Priest Skill Icons",),
    "travel": ("Archer Skill Icons",),
    "trickery": ("Thief Skill Icons",),
    "war": ("Warrior Skill Icons", "Spearman Skill Icons"),
    "water": ("Cryomancer Skill Icons",),
}

WEAPON_RULES = [
    (r"arrow|bolt", ("WeaponIconsVol1/Arrow", "Arrow Icons")),
    (r"crossbow", ("WeaponIconsVol1/Crossbow", "Crossbowman Skill Icons")),
    (r"bow", ("WeaponIconsVol1/Bow", "Bow Icons")),
    (r"dagger|kukri|razor", ("WeaponIconsVol1/Dagger", "MedievalIcons/WeponMedieval/OldDagger")),
    (r"axe|pick", ("WeaponIconsVol1/Axe", "MedievalIcons/WeponMedieval/AxeViking")),
    (r"sword|rapier|scimitar|falchion|blade|greatsword", ("WeaponIconsVol1/Sword", "MedievalIcons/WeponMedieval/Sword")),
    (r"spear|lance|halberd|glaive|ranseur|trident|pike", ("WeaponIconsVol1/Spear", "Lance Icons")),
    (r"staff|quarterstaff", ("WeaponIconsVol1/staff", "Staff Icons")),
    (r"mace|hammer|club|morningstar|flail|sap", ("WeaponIconsVol1/Hammer", "Crushing Weapons Icons")),
    (r"scythe|sickle", ("WeaponIconsVol1/Scythe", "MedievalIcons/WeponMedieval/Sickle")),
    (r"sling|bullet", ("WeaponIconsVol1/Bullets", "Arrow Icons")),
    (r"whip", ("MedievalIcons/WeponMedieval/TheWhip", "WeaponIconsVol1/Dagger")),
    (r"shield|buckler", ("WeaponIconsVol1/shield", "Shield Icons")),
]


def school_key(value: str) -> str:
    text = str(value or "universal").split(",")[0].split("[")[0].strip().lower()
    return text or "universal"


def foundry_equipment_type(row: dict) -> str:
    cat = f"{row.get('category') or ''} {row.get('subcategory') or ''}".lower()
    family = str(row.get("family") or "").lower()
    if "weapon" in cat or "weapon" in family:
        return "weapon"
    if "armor" in cat or "shield" in cat or "armor" in family:
        return "armor"
    return "equipment"


def magic_item_pool_specs(row: dict) -> list[tuple]:
    name = str(row.get("name") or "").lower()
    category = str(row.get("category") or "").lower()
    rules = [
        (("ring",), ("Jewelry Icons", "RingAndNeck_Icons")),
        (("amulet", "necklace", "periapt", "brooch", "scarab"), ("Jewelry Icons", "RingAndNeck_Icons/necklace")),
        (("potion", "oil", "elixir", "philter"), ("Alchemical Potions Icons", "Elixir Icons")),
        (("scroll",), ("Scroll Icons",)),
        (("wand",), ("WeaponIconsVol1/Wand", "Staff Icons")),
        (("staff",), ("Staff Icons", "WeaponIconsVol1/staff")),
        (("rod",), ("Staff Icons", "Magical Artifact Icons")),
        (("sword", "blade", "rapier"), ("Sword Icons",)),
        (("axe",), ("Axe Icons",)),
        (("bow",), ("Bow Icons",)),
        (("armor", "mail", "plate", "breastplate"), ("Armor Icons",)),
        (("shield",), ("Shield Icons",)),
        (("cloak", "robe", "cape", "mantle"), ("ArmorIcons/ArmorSet_Icons/Cloak", "Belt Icons")),
        (("boot", "slipper"), ("Boot Icons",)),
        (("glove", "gauntlet", "bracer"), ("Glove Icons",)),
        (("helm", "hat", "crown", "circlet", "headband"), ("Helmet Icons",)),
        (("belt", "girdle"), ("Belt Icons",)),
        (("bag", "handy haversack", "portable hole"), ("Loot Icons 1", "Treasure Chests Icons")),
    ]
    hay = f"{category} {name}"
    for needles, packs in rules:
        if any(n in hay for n in needles) or any(n in category for n in needles):
            return [(p,) for p in packs]
    category_map = {
        "armor": [("Armor Icons",), ("BasicArmor_Icons/Chest",)],
        "shield": [("Shield Icons",)],
        "armor, shield": [("Armor Icons",), ("Shield Icons",)],
        "weapon": [("Sword Icons",), ("WeaponIconsVol1/Sword",)],
        "ring": [("Jewelry Icons",), ("RingAndNeck_Icons/Ring",)],
        "rod": [("Staff Icons",), ("Magical Artifact Icons",)],
        "staff": [("Staff Icons",)],
        "wondrous": [("Magical Artifact Icons",), ("Loot Icons 2",)],
        "artifact": [("Magical Artifact Icons",)],
        "potion": [("Alchemical Potions Icons",), ("Elixir Icons",)],
        "oil": [("Alchemical Potions Icons",), ("Liquid Icons",)],
        "potion, oil": [("Alchemical Potions Icons",)],
        "scroll": [("Scroll Icons",)],
        "wand": [("Staff Icons",), ("WeaponIconsVol1/Wand",)],
        "cursed": [("Magical Artifact Icons",), ("Undead Loot Icons",)],
        "psicrown": [("Helmet Icons",), ("Magical Artifact Icons",)],
        "universal items": [("Magical Artifact Icons",)],
    }
    return category_map.get(category, [("Magical Artifact Icons",), ("Loot Icons 1",)])


def equipment_pool_specs(row: dict) -> list[tuple]:
    name = str(row.get("name") or "").lower()
    family = str(row.get("family") or "").lower()
    category = str(row.get("category") or "").lower()
    if "shield" in category or "shield" in name or "buckler" in name:
        return [("WeaponIconsVol1/shield",), ("Shield Icons",)]
    if "armor" in family or category == "armor":
        return [("Armor Icons",), ("BasicArmor_Icons/Chest",)]
    if "weapon" in family:
        for pattern, packs in WEAPON_RULES:
            if re.search(pattern, name):
                return [(p,) for p in packs]
        return [("Sword Icons",), ("Added Weapon Icons",)]
    goods_rules = [
        (r"wheat|flour|chicken|goat|sheep|pig|cow|ox|food|ration|trail", ("Food Icons", "Fruit Icons")),
        (r"torch|candle|lamp|oil", ("Loot Icons 1", "BuildingMaterials/Torch")),
        (r"rope|chain|piton|grappling", ("Loot Icons 2", "ProfessionIcons/LootIcons")),
        (r"potion|acid|alchemist|tindertwig|sunrod|thunderstone|tanglefoot|holy water", ("Alchemical Potions Icons", "Liquid Icons")),
        (r"spellbook|book|paper|ink|map", ("Book Icons", "Scroll Icons")),
        (r"chest|lock|manacle", ("Treasure Chests Icons", "Key Icons")),
        (r"horse|mule|pony|dog|donkey", ("Hunting Icons 1", "Farming Icons")),
        (r"service|hireling|coach|inn|meal|stabling", ("Currency Icons", "ProfessionIcons/QuestIcons")),
        (r"gold|silver|platinum|coin|iron|copper", ("Currency Icons",)),
    ]
    for pattern, packs in goods_rules:
        if re.search(pattern, name):
            return [(p,) for p in packs]
    if "trade" in family:
        return [("Craft Resources Icons",), ("ProfessionIcons/ResourceIcons",)]
    return [("Loot Icons 3",), ("ProfessionIcons/LootIcons",), ("Goods",)]


def main():
    if ICON_DIR.exists():
        for old in ICON_DIR.glob("*.webp"):
            old.unlink()

    lib = IconLibrary()
    lib.open()
    try:
        fallback = lib.pool("Loot Icons 1") or lib.pool("Magical Artifact Icons") or [lib.entries[0]]
        by_key: dict[str, str] = {}
        by_name: dict[str, str] = {}
        counts: dict[str, int] = {}

        def assign(doc_type: str, name: str, pool: list):
            path = pick(lib, pool or fallback, f"{doc_type}:{name}")
            by_key[item_key(doc_type, name)] = path
            by_name.setdefault(normalize_name_key(name), path)
            counts[doc_type] = counts.get(doc_type, 0) + 1

        classes = load_json(SRD / "raw_classes.json")
        char_bg = [
            hit for hit in lib.pool("Characters_WithBackground", prefer_background=False)
            if "/human" in hit[1].lower() or "/knight" in hit[1].lower() or "/warrior" in hit[1].lower()
        ]
        avatar = lib.pool("Avatar Fantasy Icons")
        for row in classes:
            name = row["name"]
            prefixes = CLASS_PORTRAITS.get(normalize_name_key(name), ())
            pool = []
            for prefix in prefixes:
                pref = prefix.lower()
                for hit in lib.pool("Characters_WithBackground", prefer_background=False):
                    stem = Path(hit[1]).stem.lower()
                    if stem == pref or stem.startswith(pref):
                        pool.append(hit)
            if not pool:
                pool = char_bg or avatar or fallback
            assign("class", name, pool)

        spells = load_json(SRD / "raw_spells.json")
        for row in spells:
            school = school_key(row.get("school"))
            descriptor = str(row.get("descriptor") or "").lower()
            specs = []
            if "fire" in descriptor:
                specs.append(("Pyromancer Skill Icons",))
            elif "cold" in descriptor:
                specs.append(("Cryomancer Skill Icons",))
            elif "electric" in descriptor:
                specs.append(("Lightning Mage Skill Icons",))
            elif "acid" in descriptor:
                specs.append(("Alchemist Skill Icons",))
            packs = SPELL_SCHOOL_PACKS.get(school, ("Magician Skill Icons",))
            specs.extend((p,) for p in packs)
            assign("spell", row["name"], first_pool(lib, specs, fallback))

        powers = load_json(SRD / "raw_powers.json")
        for row in powers:
            disc = str(row.get("discipline") or "").strip().lower()
            packs = POWER_PACKS.get(disc, ("Magician Skill Icons",))
            assign("spell", row["name"], first_pool(lib, [(p,) for p in packs], fallback))

        feats = load_json(SRD / "raw_feats.json")
        for row in feats:
            ftype = str(row.get("type") or "general").strip().lower()
            packs = FEAT_TYPE_PACKS.get(ftype, FEAT_TYPE_PACKS["general"])
            name = row["name"].lower()
            specs = []
            if "spell" in name or "magic" in name:
                specs.append(("Magician Skill Icons",))
            if "weapon" in name or "attack" in name:
                specs.append(("Warrior Skill Icons",))
            specs.extend((p,) for p in packs)
            assign("feat", row["name"], first_pool(lib, specs, fallback))

        equipment = load_json(SRD / "raw_equipment.json")
        for row in equipment:
            doc_type = foundry_equipment_type(row)
            assign(doc_type, row["name"], first_pool(lib, equipment_pool_specs(row), fallback))

        items = load_json(SRD / "raw_items.json")
        for row in items:
            assign("equipment", row["name"], first_pool(lib, magic_item_pool_specs(row), fallback))

        domains = load_json(SRD / "raw_domains.json")
        for row in domains:
            packs = DOMAIN_PACKS.get(normalize_name_key(row["name"]), ("Priest Skill Icons",))
            assign("feature", row["name"], first_pool(lib, [(p,) for p in packs], fallback))

        skills = json.loads((HERE / "srd-skill-names.json").read_text(encoding="utf-8"))
        skill_pool = first_pool(
            lib,
            [("ProfessionIcons/ProfessionAndCraftIcons",), ("MedievalIcons/SkillsMedieval",), ("Buff Skill Icons",)],
            fallback,
        )
        for name in skills:
            assign("skill", name, skill_pool)

        catalog = {
            "generatedFrom": "CraftPix Fantasy RPG Icons + 6000FantasyIcons",
            "mappedCount": len(by_key),
            "iconCount": len(list(ICON_DIR.glob("*.webp"))),
            "counts": counts,
            "byKey": dict(sorted(by_key.items())),
            "byName": dict(sorted(by_name.items())),
        }
        MAP_PATH.write_text(json.dumps(catalog, indent=2) + "\n", encoding="utf-8")
        print(
            f"Mapped {catalog['mappedCount']} compendium entries onto {catalog['iconCount']} icons."
        )
        for key, value in sorted(counts.items()):
            print(f"  {key}: {value}")
    finally:
        lib.close()


if __name__ == "__main__":
    main()
