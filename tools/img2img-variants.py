"""Img2img seed variants for stubborn tokens. Writes tools/token-variants only."""

from __future__ import annotations

import importlib.util
import json
import os
import shutil
import sys
import uuid
from pathlib import Path

from PIL import Image

_SPEC = importlib.util.spec_from_file_location(
    "generate_tokens",
    Path(__file__).with_name("generate-tokens.py"),
)
gen = importlib.util.module_from_spec(_SPEC)
_SPEC.loader.exec_module(gen)

SLUG = sys.argv[1]
SOURCE = Path(sys.argv[2])
SEEDS = [int(part) for part in os.environ.get("VARIANT_SEEDS", "19,41,67").split(",")]
DENOISE = float(os.environ.get("IMG2IMG_DENOISE", "0.55"))
OUT = Path(__file__).with_name("token-variants")
COMFY_INPUT = Path(r"C:\Users\Draco\ComfyUI\input")


def workflow(prompt: str, seed: int, prefix: str, negative: str, image_name: str) -> dict:
    return {
        "4": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": gen.CHECKPOINT}},
        "10": {"class_type": "LoadImage", "inputs": {"image": image_name}},
        "11": {
            "class_type": "ImageScale",
            "inputs": {
                "image": ["10", 0],
                "upscale_method": "lanczos",
                "width": gen.WIDTH,
                "height": gen.WIDTH,
                "crop": "center",
            },
        },
        "12": {"class_type": "VAEEncode", "inputs": {"pixels": ["11", 0], "vae": ["4", 2]}},
        "6": {"class_type": "CLIPTextEncode", "inputs": {"text": f"{gen.STYLE}, {prompt}", "clip": ["4", 1]}},
        "7": {"class_type": "CLIPTextEncode", "inputs": {"text": negative, "clip": ["4", 1]}},
        "3": {
            "class_type": "KSampler",
            "inputs": {
                "seed": seed,
                "steps": gen.STEPS,
                "cfg": gen.CFG,
                "sampler_name": "dpmpp_2m",
                "scheduler": "karras",
                "denoise": DENOISE,
                "model": ["4", 0],
                "positive": ["6", 0],
                "negative": ["7", 0],
                "latent_image": ["12", 0],
            },
        },
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["4", 2]}},
        "9": {"class_type": "SaveImage", "inputs": {"filename_prefix": prefix, "images": ["8", 0]}},
    }


def main() -> None:
    prompts = json.loads(gen.PROMPT_PATH.read_text(encoding="utf-8"))
    if gen.HL_ART_PATH.exists():
        prompts.update(json.loads(gen.HL_ART_PATH.read_text(encoding="utf-8")).get("prompts") or {})
    extras = {}
    if gen.NEGATIVE_PATH.exists():
        extras = json.loads(gen.NEGATIVE_PATH.read_text(encoding="utf-8"))
    prompt = prompts[SLUG]
    negative = gen.NEGATIVE
    if extras.get(SLUG):
        negative = f"{negative}, {extras[SLUG]}"

    COMFY_INPUT.mkdir(parents=True, exist_ok=True)
    image_name = f"cts-i2i-{SLUG}.png"
    Image.open(SOURCE).convert("RGB").save(COMFY_INPUT / image_name, "PNG")
    OUT.mkdir(parents=True, exist_ok=True)
    client_id = str(uuid.uuid4())
    done = 0
    for offset in SEEDS:
        seed = (gen.seed_for(SLUG) + offset) & 0xFFFFFFFF
        queued = gen.post_json(
            "/prompt",
            {
                "prompt": workflow(prompt, seed, f"cts-i2i-{SLUG}-{offset}", negative, image_name),
                "client_id": client_id,
            },
        )
        src = gen.wait_for_image(queued["prompt_id"])
        dest = OUT / f"{SLUG}-i2i-{offset}.webp"
        gen.to_token(src, dest)
        done += 1
        print(f"wrote {dest.name} ({done})", flush=True)
    print(f"finished {done}", flush=True)


if __name__ == "__main__":
    main()
