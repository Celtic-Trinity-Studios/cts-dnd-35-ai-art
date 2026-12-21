import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
extra_path = root / "tools" / "hl-missing-art-extra.json"
data = json.loads(extra_path.read_text(encoding="utf-8"))

# Stonechild is a young stone giant. Reuse the adult stone giant token
# instead of generating a child portrait.
data["prompts"].pop("stonechild", None)
for key, slug in list(data["byName"].items()):
    if slug == "stonechild":
        data["byName"][key] = "stone-giant"

lines = [
    "/** Hero Lab names that use the extra private tokens. */",
    "export const HL_EXTRA_TOKEN_BY_NAME = {",
]
for key in sorted(data["byName"]):
    lines.append(f"  {json.dumps(key)}: {json.dumps(data['byName'][key])},")
lines.append("};")
lines.append("")

(root / "scripts" / "hl-extra-names.mjs").write_text("\n".join(lines), encoding="utf-8")
extra_path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
print("slugs", len(data["prompts"]), "names", len(data["byName"]))
