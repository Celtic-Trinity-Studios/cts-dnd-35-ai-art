"""Generate private illustrated tokens for unmatched SRD monsters via local ComfyUI."""

from __future__ import annotations

import json
import os
import sys
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
PROMPT_PATH = Path(__file__).with_name("token-prompts.json")
HL_ART_PATH = Path(__file__).with_name("hl-missing-art.json")
HL_ART_EXTRA_PATH = Path(__file__).with_name("hl-missing-art-extra.json")
NEGATIVE_PATH = Path(__file__).with_name("token-negatives.json")
OUT_DIR = ROOT / "assets" / "monsters"
COMFY = "http://127.0.0.1:8188"
CHECKPOINT = os.environ.get("TOKEN_CHECKPOINT", "dreamshaper_8.safetensors")
STYLE = os.environ.get(
    "TOKEN_STYLE",
    "fantasy tabletop RPG token portrait, single creature centered and filling the frame, "
    "painterly illustration, dramatic lighting, dark background, highly detailed, no text",
)
NEGATIVE = (
    "text, letters, watermark, logo, signature, caption, blurry, low quality, jpeg artifacts, "
    "photo, frame, border, UI, collage, multiple views, cropped head, nude, nsfw, topless, naked"
)
WIDTH = int(os.environ.get("TOKEN_SIZE", "512"))
STEPS = int(os.environ.get("TOKEN_STEPS", "24"))
CFG = float(os.environ.get("TOKEN_CFG", "7"))


def workflow(prompt: str, seed: int, prefix: str, negative: str) -> dict:
    return {
        "4": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": CHECKPOINT}},
        "5": {"class_type": "EmptyLatentImage", "inputs": {"width": WIDTH, "height": WIDTH, "batch_size": 1}},
        "6": {"class_type": "CLIPTextEncode", "inputs": {"text": f"{STYLE}, {prompt}", "clip": ["4", 1]}},
        "7": {"class_type": "CLIPTextEncode", "inputs": {"text": negative, "clip": ["4", 1]}},
        "3": {
            "class_type": "KSampler",
            "inputs": {
                "seed": seed,
                "steps": STEPS,
                "cfg": CFG,
                "sampler_name": "dpmpp_2m",
                "scheduler": "karras",
                "denoise": 1,
                "model": ["4", 0],
                "positive": ["6", 0],
                "negative": ["7", 0],
                "latent_image": ["5", 0],
            },
        },
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["4", 2]}},
        "9": {"class_type": "SaveImage", "inputs": {"filename_prefix": prefix, "images": ["8", 0]}},
    }


def post_json(path: str, payload: dict) -> dict:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        f"{COMFY}{path}",
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as res:
        return json.loads(res.read().decode("utf-8"))


def get_json(path: str) -> dict:
    with urllib.request.urlopen(f"{COMFY}{path}", timeout=60) as res:
        return json.loads(res.read().decode("utf-8"))


def wait_for_image(prompt_id: str, timeout_s: int = 300) -> Path:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        history = get_json(f"/history/{prompt_id}")
        item = history.get(prompt_id)
        if item and item.get("outputs"):
            for node in item["outputs"].values():
                for image in node.get("images", []):
                    folder = Path(r"C:\Users\Draco\ComfyUI") / image.get("type", "output")
                    if image.get("subfolder"):
                        folder = folder / image["subfolder"]
                    return folder / image["filename"]
        time.sleep(0.6)
    raise TimeoutError(prompt_id)


def to_token(src: Path, dest: Path) -> None:
    image = Image.open(src).convert("RGBA")
    image = image.resize((512, 512), Image.Resampling.LANCZOS)
    mask = Image.new("L", (512, 512), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((8, 8, 503, 503), fill=255)
    canvas = Image.new("RGBA", (512, 512), (0, 0, 0, 255))
    canvas.paste(image, (0, 0), mask)
    canvas.convert("RGB").save(dest, "WEBP", quality=86, method=6)


def seed_for(slug: str) -> int:
    value = 2166136261
    for ch in slug:
        value ^= ord(ch)
        value = (value * 16777619) & 0xFFFFFFFF
    return value or 1


def main() -> None:
    prompts = json.loads(PROMPT_PATH.read_text(encoding="utf-8"))
    if HL_ART_PATH.exists():
        hl_art = json.loads(HL_ART_PATH.read_text(encoding="utf-8"))
        prompts.update(hl_art.get("prompts") or {})
    if HL_ART_EXTRA_PATH.exists():
        hl_extra = json.loads(HL_ART_EXTRA_PATH.read_text(encoding="utf-8"))
        prompts.update(hl_extra.get("prompts") or {})
    extras = {}
    if NEGATIVE_PATH.exists():
        extras = json.loads(NEGATIVE_PATH.read_text(encoding="utf-8"))
    only = set(sys.argv[1:])
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    client_id = str(uuid.uuid4())
    done = 0
    for slug, prompt in prompts.items():
        if only and slug not in only:
            continue
        dest = OUT_DIR / f"{slug}.webp"
        if dest.exists() and not only:
            print(f"skip {slug}")
            done += 1
            continue
        seed = (seed_for(slug) + int(os.environ.get("SEED_OFFSET", "0"))) & 0xFFFFFFFF
        negative = NEGATIVE
        extra = extras.get(slug)
        if extra:
            negative = f"{NEGATIVE}, {extra}"
        queued = post_json("/prompt", {"prompt": workflow(prompt, seed, f"cts-{slug}", negative), "client_id": client_id})
        prompt_id = queued["prompt_id"]
        src = wait_for_image(prompt_id)
        to_token(src, dest)
        done += 1
        print(f"wrote {dest.name} ({done})")
    print(f"finished {done}")


if __name__ == "__main__":
    main()
