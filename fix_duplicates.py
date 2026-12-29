#!/usr/bin/env python3
"""
Fix duplicate/undersized scene images by downloading distinct replacements
from Wikimedia Commons (custom User-Agent) with Openverse fallback.

Validates each candidate: valid RGB JPEG, width >= 800px, hash not matching
any existing scene1..scene8 image.

Usage: python fix_duplicates.py <scene_number> <query> [<scene_number> <query> ...]
"""
import hashlib
import json
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

PROJECT_ROOT = Path(__file__).parent
IMAGES_DIR = PROJECT_ROOT / "public" / "images"
STAGE_DIR = PROJECT_ROOT / "_fix_stage"

WIKIMEDIA_HEADERS = {
    "User-Agent": "MeusShortsBot/1.0 (https://github.com/enigmashorts/meus-shorts)",
}
OPENVERSE_HEADERS = {
    "User-Agent": "MeusShortsBot/1.0 (https://github.com/enigmashorts/meus-shorts)",
}
MIN_WIDTH = 800


def md5_of(path):
    h = hashlib.md5()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 16), b""):
            h.update(chunk)
    return h.hexdigest()


def existing_hashes():
    hashes = {}
    for i in range(1, 9):
        p = IMAGES_DIR / f"scene{i}.jpg"
        if p.exists():
            hashes[i] = md5_of(p)
    return hashes


def validate_image(path, existing):
    """Return (ok, reason). Checks JPEG, RGB, width, uniqueness."""
    try:
        from PIL import Image
        with Image.open(path) as im:
            im.verify()
        with Image.open(path) as im:
            fmt = im.format
            mode = im.mode
            width, _ = im.size
            # convert check: ensure it decodes as RGB
            if fmt != "JPEG":
                return False, f"not JPEG (format={fmt})"
            if mode not in ("RGB",):
                return False, f"mode={mode}"
            if width < MIN_WIDTH:
                return False, f"width={width} < {MIN_WIDTH}"
    except Exception as e:
        return False, f"invalid image: {e}"

    digest = md5_of(path)
    if digest in existing.values():
        return False, "duplicate hash of existing scene"
    return True, "ok"


def wikimedia_candidates(query, limit=10):
    """Return list of direct image URLs from Wikimedia Commons search."""
    search_url = (
        "https://commons.wikimedia.org/w/api.php"
        "?action=query"
        "&format=json"
        "&list=search"
        f"&srsearch={urllib.parse.quote(query)}"
        f"&srlimit={limit}"
        "&srnamespace=6"
    )
    req = urllib.request.Request(search_url, headers=WIKIMEDIA_HEADERS)
    with urllib.request.urlopen(req, timeout=30) as r:
        data = json.loads(r.read().decode())

    results = data.get("query", {}).get("search", [])
    if not results:
        return []

    titles = "|".join(r["title"] for r in results[:limit])
    info_url = (
        "https://commons.wikimedia.org/w/api.php"
        "?action=query"
        "&format=json"
        f"&titles={urllib.parse.quote(titles)}"
        "&prop=imageinfo"
        "&iiprop=url|size|mime"
        "&iiurlwidth=1080"
    )
    req = urllib.request.Request(info_url, headers=WIKIMEDIA_HEADERS)
    with urllib.request.urlopen(req, timeout=30) as r:
        file_data = json.loads(r.read().decode())

    candidates = []
    for page in file_data.get("query", {}).get("pages", {}).values():
        info = page.get("imageinfo", [])
        if not info:
            continue
        ii = info[0]
        mime = ii.get("mime", "")
        if mime not in ("image/jpeg",):
            continue
        width = ii.get("thumbwidth") or ii.get("width", 0)
        if width < MIN_WIDTH:
            continue
        url = ii.get("thumburl") or ii.get("url")
        if url:
            candidates.append(url)
    return candidates


def openverse_candidates(query):
    """Return list of image URLs from Openverse API."""
    url = (
        "https://api.openverse.org/v1/images/"
        f"?q={urllib.parse.quote(query)}"
        "&page_size=20"
    )
    req = urllib.request.Request(url, headers=OPENVERSE_HEADERS)
    with urllib.request.urlopen(req, timeout=30) as r:
        data = json.loads(r.read().decode())
    out = []
    for res in data.get("results", []):
        u = res.get("url") or ""
        if u.lower().endswith((".jpg", ".jpeg")):
            out.append(u)
    return out


def fetch(url, dest):
    host = urllib.parse.urlparse(url).netloc
    headers = dict(WIKIMEDIA_HEADERS) if "wikimedia" in host else {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                      "AppleWebKit/537.36 (KHTML, like Gecko) "
                      "Chrome/120.0.0.0 Safari/537.36"
    }
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=60) as r:
        if r.status != 200:
            raise RuntimeError(f"HTTP {r.status}")
        data = r.read()
    with open(dest, "wb") as f:
        f.write(data)
    return len(data)


def find_replacement(scene_num, query, existing):
    """Try Wikimedia then Openverse; return path to a valid staged file."""
    attempts = [
        ("wikimedia", wikimedia_candidates),
        ("openverse", openverse_candidates),
    ]
    for source, get_candidates in attempts:
        print(f"Scene {scene_num}: searching {source} for '{query}'...")
        try:
            candidates = get_candidates(query)
        except Exception as e:
            print(f"   search failed: {e}")
            continue
        print(f"   {len(candidates)} candidate URLs")
        for idx, url in enumerate(candidates, 1):
            dest = STAGE_DIR / f"scene{scene_num}_cand{idx}.jpg"
            try:
                size = fetch(url, dest)
            except Exception as e:
                print(f"   [{idx}] download failed: {e}")
                continue
            ok, reason = validate_image(dest, existing)
            if ok:
                print(f"   [{idx}] VALID ({size} bytes) <- {url[:90]}")
                return dest
            else:
                print(f"   [{idx}] rejected ({reason})")
                dest.unlink(missing_ok=True)
            time.sleep(0.5)
    return None


def main():
    if len(sys.argv) < 3 or len(sys.argv) % 2 == 0:
        print("Usage: python fix_duplicates.py <scene> <query> [<scene> <query> ...]")
        return 2

    pairs = [(int(sys.argv[i]), sys.argv[i + 1]) for i in range(1, len(sys.argv), 2)]

    STAGE_DIR.mkdir(exist_ok=True)
    # keep staging dir clean
    for f in STAGE_DIR.glob("*"):
        f.unlink()

    existing = existing_hashes()
    print("Existing scene hashes:")
    for k, v in existing.items():
        print(f"  scene{k}: {v}")

    results = {}
    for scene_num, query in pairs:
        path = find_replacement(scene_num, query, existing)
        if path:
            # add new hash so subsequent scenes can't collide with it either
            existing[scene_num] = md5_of(path)
            results[scene_num] = path
        else:
            print(f"Scene {scene_num}: NO VALID REPLACEMENT FOUND")

    print("\nResult:")
    for scene_num, path in results.items():
        final = IMAGES_DIR / f"scene{scene_num}.jpg"
        path.replace(final)
        print(f"  scene{scene_num}.jpg replaced with {path.name}")
    for scene_num, _ in pairs:
        if scene_num not in results:
            print(f"  scene{scene_num}.jpg NOT replaced")

    return 0 if len(results) == len(pairs) else 1


if __name__ == "__main__":
    sys.exit(main())
