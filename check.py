"""Check Silvermoon presets or exported themes using only the Python standard library."""
import argparse
import json
import re
from urllib.parse import unquote
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def luminance(color):
    if not isinstance(color, str) or not re.fullmatch(r"#[0-9a-fA-F]{6}", color):
        raise ValueError(color)
    channels = [int(color[i:i+2], 16) / 255 for i in (1, 3, 5)]
    linear = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4
              for x in channels]
    return sum(x * w for x, w in zip(linear, (0.2126, 0.7152, 0.0722)))


def check_file(path, expected=None):
    raw = path.read_text(encoding="utf-8-sig").strip()
    prefix = "codex-theme-v1:"
    if raw.startswith(prefix):
        raw = raw[len(prefix):].strip()
        if not raw.startswith("{"):
            raw = unquote(raw, errors="strict")
    elif expected or raw.startswith("codex-theme-"):
        raise ValueError("Invalid theme header")
    preset = json.loads(raw)
    mode = preset["variant"]
    if mode not in ("dark", "light") or (expected and mode != expected):
        raise ValueError("Invalid theme variant")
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


def check(mode):
    check_file(ROOT / (mode + ".txt"), mode)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", type=Path, nargs="*", help="v1 themes or JSON files")
    args = parser.parse_args()
    failed = False
    for path in args.files or [ROOT / "dark.txt", ROOT / "light.txt"]:
        try:
            print(path.name)
            check_file(path, None if args.files else path.stem)
        except (OSError, ValueError, TypeError, KeyError, RecursionError) as error:
            print(f"FAIL {path.name}: {error}")
            failed = True
    raise SystemExit(int(failed))
