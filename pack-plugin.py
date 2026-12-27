#!/usr/bin/env python3
"""Pack one Lava extension into release/<id>.zip.

Usage: python pack-plugin.py lava-graph
"""
from pathlib import Path
import sys, zipfile

ROOT = Path(__file__).resolve().parent

def main():
    if len(sys.argv) != 2:
        print("Usage: python pack-plugin.py <extension-folder>")
        return 2
    src = ROOT / sys.argv[1]
    if not (src / "manifest.json").is_file() or not (src / "main.js").is_file():
        print(f"Not found manifest.json/main.js in {src}")
        return 2
    out_dir = ROOT / "release"; out_dir.mkdir(exist_ok=True)
    out = out_dir / f"{src.name}.zip"
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.write(src / "manifest.json", "manifest.json")
        z.write(src / "main.js", "main.js")
        for extra in ("README.md",):
            p = src / extra
            if p.is_file(): z.write(p, extra)
    print(f"{out} ({out.stat().st_size} bytes)")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
