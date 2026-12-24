"""Check both Silvermoon presets using only the Python standard library."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def luminance(color):
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", color):
        raise ValueError(color)
    channels = [int(color[i:i+2], 16) / 255 for i in (1, 3, 5)]
    linear = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4
              for x in channels]
    return sum(x * w for x, w in zip(linear, (0.2126, 0.7152, 0.0722)))


def check(mode):
    raw = (ROOT / (mode + ".txt")).read_text(encoding="utf-8").strip()
    prefix, _, payload = raw.partition(":")
    preset = json.loads(payload)
    if prefix != "codex-theme-v1" or preset["variant"] != mode:
        raise ValueError("Invalid theme header or variant")
    theme = preset["theme"]
    background = luminance(theme["surface"])
    colors = {"ink": theme["ink"], "accent": theme["accent"]}
    for name in ("diffAdded", "diffRemoved", "skill"):
        colors[name] = theme["semanticColors"][name]
    for name, value in colors.items():
        lo, hi = sorted((background, luminance(value)))
        ratio = (hi + 0.05) / (lo + 0.05)
        print(f"{mode:5} {name:12} {ratio:.2f} to 1")
        if ratio < 4.5:
            raise ValueError(f"Low contrast in {mode} / {name}")


if __name__ == "__main__":
    for variant in ("dark", "light"):
        check(variant)
