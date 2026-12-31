#!/usr/bin/env python3
"""
Fabrica Definitiva de Shorts em Ingles

This script:
1. Reads roteiro.json for narration text and image queries
2. Clears public/images/ folder
3. Generates English narration with edge-tts (voice en-US-ChristopherNeural)
4. Measures narration.mp3 duration (ffprobe, mutagen fallback) and
   auto-syncs narrationTotalDuration in src/Root.tsx
5. Generates synchronized captions.json
6. Downloads 8 images: Openverse API primary (no API key) +
   Wikimedia Commons fallback, trying several candidates per query
7. Strict validation with Pillow: every image converted to RGB JPEG,
   width >= 800px, duplicate URLs/MD5 hashes never saved twice
8. Runs npx remotion bundle src/index.ts
9. Does NOT git add/commit/push (user reviews public/images first)

Usage: python fabrica.py
"""

import json
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from hashlib import md5
from io import BytesIO
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    print("ERROR: Pillow is required. Install it with: pip install Pillow")
    sys.exit(1)

PROJECT_ROOT = Path(__file__).parent
ROTEIRO_PATH = PROJECT_ROOT / "roteiro.json"
PUBLIC_DIR = PROJECT_ROOT / "public"
IMAGES_DIR = PUBLIC_DIR / "images"
CAPTIONS_PATH = PUBLIC_DIR / "captions.json"
AUDIO_PATH = PUBLIC_DIR / "narration.mp3"
ROOT_TS_PATH = PROJECT_ROOT / "src" / "Root.tsx"

USER_AGENT = "MeusShortsBot/2.0 (https://github.com/enigmashorts/meus-shorts)"
OPENVERSE_URL = "https://api.openverse.org/v1/images/"
OPENVERSE_PARAMS = {"category": "photograph", "size": "large", "page_size": 15}
WIKIMEDIA_API = "https://commons.wikimedia.org/w/api.php"

MIN_WIDTH = 800          # required image width in pixels
MIN_BYTES = 5 * 1024     # ignore files smaller than 5 KB
MAX_BYTES = 30 * 1024 * 1024  # ignore files larger than 30 MB
API_DELAY = 12.0          # polite delay between search API calls (with jitter)
DOWNLOAD_DELAY = 3.0     # polite delay between image downloads
RATE_LIMIT_WAIT = 20     # single bounded wait when rate-limited (NO 60s loops)

ALLOWED_EXTS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp", ".tiff", ".tif"}

# Duplicate tracking for the current run: no URL or MD5 saved twice
seen_urls = set()
seen_hashes = set()


def load_roteiro():
    with open(ROTEIRO_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def clear_public_images():
    print("\nCleaning public/ folder (narration, captions, and images)...")
    if AUDIO_PATH.exists():
        AUDIO_PATH.unlink()
        print("   Removed: narration.mp3")
    if CAPTIONS_PATH.exists():
        CAPTIONS_PATH.unlink()
        print("   Removed: captions.json")
    if IMAGES_DIR.exists():
        for file in IMAGES_DIR.glob("*"):
            if file.is_file():
                file.unlink()
                print(f"   Removed: {file.name}")
            elif file.is_dir():
                import shutil
                shutil.rmtree(file)
                print(f"   Removed dir: {file.name}")
    else:
        IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    print("   OK public/ folder cleaned")
    seen_urls.clear()
    seen_hashes.clear()


def generate_narration(roteiro):
    print("\nGenerating English narration with edge-tts...")

    text = roteiro["text"]
    voice = roteiro.get("voice", "en-US-ChristopherNeural")

    cmd = [
        sys.executable, "-m", "edge_tts",
        "--voice", voice,
        "--text", text,
        "--write-media", str(AUDIO_PATH)
    ]

    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
        if result.returncode != 0:
            print(f"   FAIL edge-tts failed: {result.stderr}")
            return False

        if not AUDIO_PATH.exists() or AUDIO_PATH.stat().st_size == 0:
            print("   FAIL Generated audio file is empty or missing")
            return False

        print(f"   OK Narration generated: {AUDIO_PATH.name} ({AUDIO_PATH.stat().st_size} bytes)")
        return True
    except subprocess.TimeoutExpired:
        print("   FAIL edge-tts timed out")
        return False
    except Exception as e:
        print(f"   FAIL Error generating narration: {e}")
        return False


def get_narration_duration():
    """Measure narration.mp3 duration via ffprobe, then mutagen, then word-count estimate."""
    print("\nChecking narration duration...")

    # 1) ffprobe
    try:
        result = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "default=noprint_wrappers=1:nokey=1", str(AUDIO_PATH)],
            capture_output=True, text=True, timeout=30
        )
        if result.returncode == 0:
            duration = float(result.stdout.strip())
            print(f"   Narration duration (ffprobe): {duration:.3f}s")
            return duration
    except Exception as e:
        print(f"   WARN ffprobe failed: {e}")

    # 2) mutagen
    try:
        import mutagen
        audio = mutagen.File(str(AUDIO_PATH))
        if audio is not None and audio.info.length:
            print(f"   Narration duration (mutagen): {audio.info.length:.3f}s")
            return audio.info.length
    except ImportError:
        print("   WARN mutagen not installed (pip install mutagen)")
    except Exception as e:
        print(f"   WARN mutagen failed: {e}")

    # 3) word-count estimate
    text = load_roteiro()["text"]
    word_count = len(re.findall(r'\b\w+\b', text))
    estimated = (word_count / 150) * 60
    print(f"   Estimated duration (word-based): {estimated:.2f}s")
    return estimated


def update_root_tsx_duration(duration):
    """Auto-sync narrationTotalDuration in src/Root.tsx on every run."""
    print(f"\nSyncing narrationTotalDuration = {duration:.3f}s into src/Root.tsx...")
    with open(ROOT_TS_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    # Match lines starting with const narrationTotalDuration or similar variations
    pattern = r"(const narrationTotalDuration\s*=\s*)[\d.]+(;.*)"
    replacement = rf"\g<1>{duration:.3f}\g<2>"
    new_content = re.sub(pattern, replacement, content, count=1)

    if new_content == content:
        # Fallback pattern if comment differs
        pattern2 = r"const narrationTotalDuration\s*=\s*[\d.]+"
        replacement2 = f"const narrationTotalDuration = {duration:.3f}"
        new_content = re.sub(pattern2, replacement2, content, count=1)

    if new_content != content:
        with open(ROOT_TS_PATH, "w", encoding="utf-8") as f:
            f.write(new_content)
        print(f"   OK Updated narrationTotalDuration to {duration:.3f}")
    else:
        print("   WARN Could not find narrationTotalDuration line - update src/Root.tsx manually")


def generate_captions(roteiro, duration):
    print("\nGenerating captions.json...")

    text = roteiro["text"]
    words = re.findall(r'\b\w+\b', text)

    words_per_second = 2.5
    word_duration = 1.0 / words_per_second

    captions = []
    current_time = 0.0
    for word in words:
        captions.append({
            "word": word,
            "start": round(current_time * 1000),
            "end": round((current_time + word_duration) * 1000)
        })
        current_time += word_duration

    if captions:
        captions[-1]["end"] = round(duration * 1000)

    with open(CAPTIONS_PATH, "w", encoding="utf-8") as f:
        json.dump(captions, f, ensure_ascii=False, indent=2)

    print(f"   OK Captions generated: {len(captions)} words -> {CAPTIONS_PATH.name}")
    return True


# ============================================================
# HTTP helpers
# ============================================================

def fetch_json(url, headers, timeout=30):
    """GET a JSON API. Returns (data, err) where err is None|'ratelimited'|'error'."""
    import random
    for attempt in range(2):
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=timeout) as response:
                return json.loads(response.read().decode("utf-8")), None
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt == 0:
                jitter = random.uniform(2, 5)
                wait = RATE_LIMIT_WAIT + jitter
                print(f"      WARN rate limited (429); one retry in {wait:.1f}s...")
                time.sleep(wait)
                continue
            print(f"      FAIL HTTP {e.code}: {url[:90]}")
            return None, "error"
        except Exception as e:
            print(f"      FAIL request error: {e}")
            return None, "error"
    return None, "ratelimited"


def fetch_image_bytes(url):
    """Download raw image bytes. Returns bytes or None."""
    host = urllib.parse.urlparse(url).netloc.lower()
    headers = {"User-Agent": USER_AGENT, "Accept": "image/*,*/*;q=0.8"}
    if "wikimedia" in host:
        headers["Referer"] = "https://commons.wikimedia.org/"
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=60) as response:
            data = response.read(MAX_BYTES + 1)
            if len(data) > MAX_BYTES:
                print("      FAIL image too large (>30 MB)")
                return None
            if len(data) < MIN_BYTES:
                print(f"      FAIL image too small ({len(data)} bytes)")
                return None
            return data
    except Exception as e:
        print(f"      FAIL download error: {e}")
        return None


# ============================================================
# Image sources: Openverse (primary) + Wikimedia Commons (fallback)
# ============================================================

def openverse_candidates(query):
    """Return a list of candidate image URLs from the Openverse API (no API key).

    One request per query: the response already carries width/height, so we
    filter small images client-side instead of making a second API call.
    """
    print(f"      Openverse search: '{query}'")
    time.sleep(API_DELAY)

    params = {"q": query, "page_size": 20}
    params.update(OPENVERSE_PARAMS)
    # Remove category=photograph if Openverse is too restrictive or rate-limiting
    # Let's keep parameters flexible
    url = OPENVERSE_URL + "?" + urllib.parse.urlencode(params)
    data, err = fetch_json(url, {"User-Agent": USER_AGENT})

    candidates = []
    if data:
        for r in data.get("results", []):
            u = r.get("url")
            if not u:
                continue
            w = r.get("width") or 0
            if w and w < MIN_WIDTH:
                continue
            candidates.append(u)

    # If Openverse returns nothing or rate limits, return empty list so Wikimedia fallback kicks in
    candidates = list(dict.fromkeys(candidates))
    print(f"      Openverse: {len(candidates)} candidate URLs (>= {MIN_WIDTH}px)")
    return candidates


def wikimedia_candidates(query):
    """Return a list of candidate image URLs from Wikimedia Commons."""
    print(f"      Wikimedia Commons search: '{query}'")
    time.sleep(API_DELAY)
    headers = {"User-Agent": USER_AGENT}

    search_params = {
        "action": "query", "format": "json", "list": "search",
        "srsearch": query, "srlimit": 8, "srnamespace": 6,
    }
    url = WIKIMEDIA_API + "?" + urllib.parse.urlencode(search_params)
    data, err = fetch_json(url, headers)

    # Commons search sometimes answers "cirrussearch-too-busy-error":
    # one short bounded retry, never a 60s loop
    if data and "error" in data:
        code = data["error"].get("code", "?")
        print(f"      WARN Commons busy ({code}); one retry in {RATE_LIMIT_WAIT}s...")
        time.sleep(RATE_LIMIT_WAIT)
        data, err = fetch_json(url, headers)
    if not data or "query" not in data:
        return []

    titles = [
        r["title"] for r in data.get("query", {}).get("search", [])
        if Path(r["title"]).suffix.lower() in ALLOWED_EXTS
    ]
    if not titles:
        print("      Wikimedia: no image-file titles in results")
        return []

    info_params = {
        "action": "query", "format": "json",
        "titles": "|".join(titles[:8]),
        "prop": "imageinfo", "iiprop": "url|size|mime", "iiurlwidth": 1280,
    }
    url = WIKIMEDIA_API + "?" + urllib.parse.urlencode(info_params)
    data, err = fetch_json(url, headers)
    if not data or "query" not in data:
        return []

    candidates = []
    for page in data.get("query", {}).get("pages", {}).values():
        info = page.get("imageinfo", [])
        if not info:
            continue
        ii = info[0]
        mime = ii.get("mime", "")
        if mime and not mime.startswith("image/"):
            continue
        # Check original dimensions
        width = ii.get("width") or 0
        if width and width < MIN_WIDTH:
            continue
        # Use thumburl if available (1280px wide), or original url
        u = ii.get("thumburl") or ii.get("url")
        if u:
            candidates.append(u)

    candidates = list(dict.fromkeys(candidates))
    print(f"      Wikimedia: {len(candidates)} candidate URLs")
    return candidates


def save_validated_scene(data, output_path):
    """Validate with Pillow and save as RGB JPEG. Returns True on success."""
    try:
        img = Image.open(BytesIO(data))
        img.load()
    except Exception as e:
        print(f"      FAIL not a readable image: {e}")
        return False

    if img.width < MIN_WIDTH:
        print(f"      FAIL width {img.width}px < {MIN_WIDTH}px")
        return False

    h = md5(data).hexdigest()
    if h in seen_hashes:
        print(f"      FAIL duplicate image (MD5 {h[:8]} already used in this video)")
        return False

    tmp_path = output_path.with_suffix(".tmp")
    try:
        rgb = img.convert("RGB")
        rgb.save(tmp_path, "JPEG", quality=90)
        tmp_path.replace(output_path)
    except Exception as e:
        print(f"      FAIL saving JPEG: {e}")
        if tmp_path.exists():
            tmp_path.unlink(missing_ok=True)
        return False

    seen_hashes.add(h)
    print(f"      OK saved {output_path.name} ({img.width}x{img.height}, md5 {h[:8]})")
    return True


def download_scene(index, query, output_path):
    """Try every candidate (Openverse first, then Wikimedia) until one validates."""
    for url in openverse_candidates(query) + wikimedia_candidates(query):
        if url in seen_urls:
            continue
        print(f"   Downloading image {index}: {url[:95]}")
        data = fetch_image_bytes(url)
        if data and save_validated_scene(data, output_path):
            seen_urls.add(url)
            return True
        time.sleep(DOWNLOAD_DELAY)
    return False


def download_all_images(roteiro):
    print("\nDownloading 8 images (Openverse primary + Wikimedia Commons fallback)...")

    queries = roteiro["image_queries"]
    pattern = roteiro.get("output_image_pattern", "scene{N}.jpg")

    failed = []
    for i, query in enumerate(queries, 1):
        output_path = IMAGES_DIR / pattern.replace("{N}", str(i))
        print(f"\n   Scene {i}: '{query}'")
        if not download_scene(i, query, output_path):
            failed.append((i, query, output_path))
        time.sleep(DOWNLOAD_DELAY)

    # One bounded retry pass for scenes that failed
    if failed:
        print(f"\n   Retrying {len(failed)} failed scene(s) once...")
        time.sleep(5)
        still_failed = []
        for i, query, output_path in failed:
            print(f"\n   Scene {i} (retry): '{query}'")
            if not download_scene(i, query, output_path):
                still_failed.append((i, query))
        failed = still_failed

    success = 8 - len(failed)
    print(f"\n   Downloaded {success}/8 images successfully")
    if failed:
        for i, query in failed:
            print(f"   MISSING scene{i}.jpg for query '{query}'")
    return success == 8


def validate_final_images():
    """Final check: 8 RGB JPEGs, width >= 800px, all unique."""
    print("\nValidating final images...")
    valid = 0
    final_hashes = set()
    duplicates = []
    for slot in range(1, 9):
        path = IMAGES_DIR / f"scene{slot}.jpg"
        try:
            with Image.open(path) as img:
                is_jpeg = img.format == "JPEG"
                is_rgb = img.mode == "RGB"
                wide_enough = img.width >= MIN_WIDTH
                w, h = img.size
            if is_jpeg and is_rgb and wide_enough:
                valid += 1
                fh = md5(path.read_bytes()).hexdigest()
                if fh in final_hashes:
                    duplicates.append(slot)
                final_hashes.add(fh)
                print(f"   OK scene{slot}.jpg  {w}x{h}  md5 {fh[:8]}")
            else:
                print(f"   FAIL scene{slot}.jpg jpeg={is_jpeg} rgb={is_rgb} width={img.width}")
        except FileNotFoundError:
            print(f"   FAIL scene{slot}.jpg missing")
        except Exception as e:
            print(f"   FAIL scene{slot}.jpg could not be opened: {e}")

    if duplicates:
        print(f"   FAIL duplicate images detected in scenes: {duplicates}")

    print(f"   {valid}/8 valid images")
    return valid == 8 and not duplicates


def run_remotion_bundle():
    print("\nRunning npx remotion bundle src/index.ts...")

    cmd = ["npx.cmd", "remotion", "bundle", "src/index.ts"]
    result = subprocess.run(
        cmd, cwd=PROJECT_ROOT, capture_output=True, text=True,
        timeout=300, shell=True
    )

    if result.returncode == 0:
        print("   OK Remotion bundle completed successfully")
        return True
    out = result.stdout or ""
    err = result.stderr or ""
    print("   FAIL Remotion bundle failed:")
    print(f"      stdout: {out[-500:]}")
    print(f"      stderr: {err[-500:]}")
    return False


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except AttributeError:
        pass

    print("=" * 60)
    print("     FABRICA DEFINITIVA - ENGLISH SHORT STORY")
    print("=" * 60)

    roteiro = load_roteiro()
    print(f"\nLoaded roteiro.json with {roteiro['scene_count']} scenes")

    # Step 1: Clear public/images/
    clear_public_images()

    # Step 2: Generate English narration
    if not generate_narration(roteiro):
        print("\nFAILED: narration generation failed. Aborting.")
        return False

    # Step 3: Measure duration and auto-sync src/Root.tsx
    duration = get_narration_duration()
    update_root_tsx_duration(duration)

    # Step 4: Generate captions.json
    if not generate_captions(roteiro, duration):
        print("\nWARN captions generation had issues")

    # Step 5: Download + validate 8 images
    if not download_all_images(roteiro):
        print("\nWARN some images could not be downloaded - check the list above")

    # Step 6: Final validation (RGB JPEG, width >= 800, no duplicates)
    images_ok = validate_final_images()

    # Step 7: Run remotion bundle
    bundle_ok = run_remotion_bundle()

    # Step 8: No git operations - the user reviews public/images first
    print("\nNOT pushing to GitHub - review public/images first, then run:")
    print("   git add . && git commit -m '...' && git push origin main")

    print("\n" + "=" * 60)
    if images_ok and bundle_ok:
        print("     FACTORY COMPLETED SUCCESSFULLY")
    else:
        print("     FACTORY COMPLETED WITH WARNINGS (see above)")
    print("=" * 60)

    return images_ok and bundle_ok


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
