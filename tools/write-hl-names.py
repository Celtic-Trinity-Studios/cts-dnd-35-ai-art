import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
data = json.loads((root / "tools" / "hl-missing-art.json").read_text(encoding="utf-8"))
lines = [
    "/** Hero Lab names that use newly generated private tokens. */",
    "export const HL_TOKEN_BY_NAME = {",
]
for name, slug in data["names"].items():
    lines.append(f"  {json.dumps(name.lower())}: {json.dumps(slug)},")
lines.append("};")
lines.append("")
(root / "scripts" / "hl-names.mjs").write_text("\n".join(lines), encoding="utf-8")
print(f"wrote {len(data['names'])} names")
