"""Second-pass prompts for Hero Lab tokens that still rendered as the wrong creature."""

from __future__ import annotations

import json
from pathlib import Path

ART = Path(__file__).with_name("hl-missing-art.json")
NEG = Path(__file__).with_name("token-negatives.json")

PROMPTS = {
    "beholder": "a floating beholder monster, a round fleshy body with one huge central eye and a wide fanged mouth, ten eyestalks rising above the body, front view, full creature, no decoration, no ornament",
    "displacer-beast": "a black panther with six legs walking on all six feet, two tentacles growing from its shoulders, full body side view, animal, no armor",
    "phaerimm": "a floating cone-shaped monster hovering point-down, no legs, a wide fanged mouth at the broad top, four clawed arms, a stinger at the bottom",
    "bariaur": "a centaur with a ram head and curling horns, human torso, four goat legs, standing, full body",
    "hybsil": "a small centaur with a deer head and short antlers, human torso, four deer legs, holding a bow, full body",
    "wemic": "a lion-bodied centaur, humanoid torso joined to a lion body, four lion legs, mane, full body side view",
    "equinal": "an anthropomorphic horse guard standing upright on two legs, horse head, humanoid body wearing armor, not a rider",
    "hebi-no-onna": "a snake woman whose lower body is one long serpent tail, kimono, fully clothed, no human legs, no separate snake",
    "rokuro-kubi": "a woman in a kimono with an extremely long stretched neck rising far above her shoulders, fully clothed",
    "yuan-ti-abomination": "a giant serpent with a humanoid torso and two arms rising from the coils, serpent head, scales, full body",
    "arcane-ooze": "a glowing blue puddle of magical slime on stone, runes floating in the slime, no face, no hood, no body, no creature",
    "bliss-motes": "many tiny glowing fairy lights floating in darkness, a swarm of sparkles, no person, no character, no armor",
    "bloodmote-swarm": "a cloud of red blood droplets floating in the air, a swarm of crimson motes, no skull, no creature, no person",
    "carrionstorm": "a swirling storm of bones, feathers, and carrion, no single bird, no portrait, no person",
    "faceless-stalker": "a humanoid with a smooth blank white face, no eyes, no nose, no mouth, dark cloak, full body",
    "white-pudding": "a white blob of acidic pudding slime, pale ivory ooze, no face, no eyes, no skull, no green",
    "blood-amniote": "a floating red amniotic sac of living blood, translucent membrane and vein tentacles, no skull, no face, no person",
    "aspect-of-tiamat": "a five-headed dragon, five necks and five heads colored red, blue, green, black, and white, one body, wings",
    "shadow-elemental": "a humanoid silhouette made of black smoke and living shadow, no horns, no armor, dark elemental",
    "gauntlet-guardian": "a giant floating iron gauntlet, an armored fist hovering alone in darkness, no body, no head, no legs",
    "jiangshi": "a hopping Chinese vampire, pale undead skin, arms stretched straight forward, official robes, paper talisman on the forehead, full body",
    "magma-paraelemental": "a humanoid made of molten magma and black rock, glowing cracks, no armor, no mask, full body",
    "boneyard": "a walking heap of bones and skulls, a graveyard horror, no knight, no armor",
}

NEGATIVES = {
    "beholder": "ornament, decoration, engraved ball, no eye, no mouth, dinosaur, dragon, two eyes, human, person",
    "displacer-beast": "four legs, two legs, standing person, armor, no tentacles, ribbon",
    "phaerimm": "bone mask, emblem, dragon, lizard person, standing legs, wolf",
    "bariaur": "stone carving, emblem, coat of arms, ordinary goat, no human torso",
    "hybsil": "ordinary deer, no human torso, illustration plate, emblem",
    "wemic": "lion sitting on a throne, three lions, no humanoid torso, rider",
    "equinal": "knight riding a horse, mounted rider, ordinary horse",
    "hebi-no-onna": "separate snake, human legs, snake beside a woman",
    "rokuro-kubi": "normal short neck, ordinary portrait",
    "yuan-ti-abomination": "ordinary snake, dragon, no arms, no torso",
    "arcane-ooze": "hood, face, person, creature, cloak, character",
    "bliss-motes": "person, armor, character, face close-up, crowd of people",
    "bloodmote-swarm": "skull, fish, person, creature portrait",
    "carrionstorm": "single bird, owl, eagle, portrait, person",
    "faceless-stalker": "skull, eyes, eye sockets, teeth, nose",
    "white-pudding": "green, face, eyes, skull, person",
    "blood-amniote": "skull, face, person, horns, skeleton",
    "aspect-of-tiamat": "one head, single head",
    "shadow-elemental": "horns, goat, bull, armor, clothing",
    "gauntlet-guardian": "full body, head, legs, golem body, person",
    "jiangshi": "dancer, living performer, healthy skin",
    "magma-paraelemental": "mask, armor, human face, portrait",
    "boneyard": "knight, armor, horns, single skull portrait",
}


def main() -> None:
    art = json.loads(ART.read_text(encoding="utf-8"))
    art["prompts"].update(PROMPTS)
    ART.write_text(json.dumps(art, indent=2) + "\n", encoding="utf-8")
    negatives = json.loads(NEG.read_text(encoding="utf-8"))
    negatives.update(NEGATIVES)
    NEG.write_text(json.dumps(negatives, indent=2) + "\n", encoding="utf-8")
    print(f"updated {len(PROMPTS)} prompts")


if __name__ == "__main__":
    main()
