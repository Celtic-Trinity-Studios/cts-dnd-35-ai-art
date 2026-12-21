"""Generate several seeds for stubborn tokens into tools/token-variants."""

from __future__ import annotations

import importlib.util
import json
import os
import sys
import uuid
from pathlib import Path

_SPEC = importlib.util.spec_from_file_location(
    "generate_tokens",
    Path(__file__).with_name("generate-tokens.py"),
)
gen = importlib.util.module_from_spec(_SPEC)
_SPEC.loader.exec_module(gen)

SLUGS = sys.argv[1:]
SEEDS = [int(part) for part in os.environ.get("VARIANT_SEEDS", "11,29,47").split(",")]
OUT = Path(__file__).with_name("token-variants")


def main() -> None:
    prompts = json.loads(gen.PROMPT_PATH.read_text(encoding="utf-8"))
    if gen.HL_ART_PATH.exists():
        prompts.update(json.loads(gen.HL_ART_PATH.read_text(encoding="utf-8")).get("prompts") or {})
    if gen.HL_ART_EXTRA_PATH.exists():
        prompts.update(json.loads(gen.HL_ART_EXTRA_PATH.read_text(encoding="utf-8")).get("prompts") or {})
    extras = {}
    if gen.NEGATIVE_PATH.exists():
        extras = json.loads(gen.NEGATIVE_PATH.read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    client_id = str(uuid.uuid4())
    done = 0
    for slug in SLUGS:
        prompt = prompts[slug]
        negative = gen.NEGATIVE
        if extras.get(slug):
            negative = f"{negative}, {extras[slug]}"
        for offset in SEEDS:
            seed = (gen.seed_for(slug) + offset) & 0xFFFFFFFF
            queued = gen.post_json(
                "/prompt",
                {"prompt": gen.workflow(prompt, seed, f"cts-var-{slug}-{offset}", negative), "client_id": client_id},
            )
            src = gen.wait_for_image(queued["prompt_id"])
            dest = OUT / f"{slug}-{offset}.webp"
            gen.to_token(src, dest)
            done += 1
            print(f"wrote {dest.name} ({done})", flush=True)
    print(f"finished {done}", flush=True)


if __name__ == "__main__":
    main()
