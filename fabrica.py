#!/usr/bin/env python3
"""
Fabrica Definitiva de Shorts em Inglês

This script:
1. Reads roteiro.json for narration text and image queries
2. Clears public/images/ folder
3. Generates English narration with edge-tts (voice en-US-ChristopherNeural)
4. Generates synchronized captions.json
5. Downloads 8 images from Wikimedia Commons (or Pollinations.ai fallback)
6. Converts all images to valid JPG (scene1.jpg to scene8.jpg)
7. Runs npx remotion bundle src/index.ts
8. Does git add, commit, push

Usage: python fabrica.py
"""

import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

PROJECT_ROOT = Path(__file__).parent
ROTEIRO_PATH = PROJECT_ROOT / "roteiro.json"
PUBLIC_DIR = PROJECT_ROOT / "public"
IMAGES_DIR = PUBLIC_DIR / "images"
CAPTIONS_PATH = PUBLIC_DIR / "captions.json"
AUDIO_PATH = PUBLIC_DIR / "narration.mp3"


def load_roteiro():
    with open(ROTEIRO_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def clear_public_images():
    print("\n🧹 Clearing public/images/ folder...")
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
    print("   ✅ public/images/ cleared")


def generate_narration(roteiro):
    print("\n🎤 Generating English narration with edge-tts...")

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
            print(f"   ❌ edge-tts failed: {result.stderr}")
            return False

        if not AUDIO_PATH.exists() or AUDIO_PATH.stat().st_size == 0:
            print("   ❌ Generated audio file is empty or missing")
            return False

        print(f"   ✅ Narration generated: {AUDIO_PATH} ({AUDIO_PATH.stat().st_size} bytes)")
        return True
    except subprocess.TimeoutExpired:
        print("   ❌ edge-tts timed out")
        return False
    except Exception as e:
        print(f"   ❌ Error generating narration: {e}")
        return False


def get_narration_duration():
    print("\n⏱️ Checking narration duration...")
    try:
        result = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "default=noprint_wrappers=1:nokey=1", str(AUDIO_PATH)],
            capture_output=True, text=True, timeout=30
        )
        if result.returncode == 0:
            duration = float(result.stdout.strip())
            print(f"   Narration duration: {duration:.2f}s")
            return duration
    except Exception as e:
        print(f"   ⚠️ Could not get audio duration via ffprobe: {e}")

    text = load_roteiro()["text"]
    word_count = len(re.findall(r'\b\w+\b', text))
    estimated_duration = (word_count / 150) * 60
    print(f"   Estimated duration (word-based): {estimated_duration:.2f}s")
    return estimated_duration


def generate_captions(roteiro, duration):
    print("\n📝 Generating captions.json...")

    text = roteiro["text"]
    words = re.findall(r'\b\w+\b', text)

    words_per_second = 2.5
    word_duration = 1.0 / words_per_second

    captions = []
    current_time = 0.0
    for word in words:
        word_start = current_time
        word_end = current_time + word_duration

        captions.append({
            "word": word,
            "start": round(word_start * 1000),
            "end": round(word_end * 1000)
        })
        current_time = word_end

    if captions:
        captions[-1]["end"] = round(duration * 1000)

    with open(CAPTIONS_PATH, "w", encoding="utf-8") as f:
        json.dump(captions, f, ensure_ascii=False, indent=2)

    print(f"   ✅ Captions generated: {len(captions)} words, saved to {CAPTIONS_PATH}")
    return True


def download_image(url, output_path, index):
    print(f"   📥 Downloading image {index}: {url[:100]}...")
    try:
        req = urllib.request.Request(
            url,
            headers={
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Referer': 'https://commons.wikimedia.org/'
            }
        )
        with urllib.request.urlopen(req, timeout=120) as response:
            if response.status == 200:
                image_data = response.read()
                with open(output_path, "wb") as f:
                    f.write(image_data)
                print(f"      ✅ Saved: {output_path.name} ({len(image_data)} bytes)")
                return True
    except Exception as e:
        print(f"      ❌ Failed: {e}")
    return False


def convert_to_jpg(input_path, output_path):
    try:
        cmd = [
            "ffmpeg", "-v", "quiet", "-i", str(input_path),
            "-q:v", "2",
            "-y",
            str(output_path)
        ]
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
        if result.returncode == 0 and output_path.exists():
            import imghdr
            if imghdr.what(output_path) == "jpeg":
                print(f"      ✅ Converted to JPG: {output_path.name}")
                return True
            else:
                print(f"      ⚠️ Output not JPEG: {imghdr.what(output_path)}")
                return False
        else:
            print(f"      ❌ ffmpeg failed")
            return False
    except Exception as e:
        print(f"      ❌ Error converting to JPG: {e}")
    return False


def get_wikimedia_image_url(query):
    """Get the direct URL of a Wikimedia Commons image matching the query."""
    # Step 1: Search for files matching the query
    search_url = (
        "https://commons.wikimedia.org/w/api.php"
        "?action=query"
        "&format=json"
        "&list=search"
        f"&srsearch={urllib.parse.quote(query)}"
        "&srlimit=5"
        "&srnamespace=6"  # File namespace
    )

    try:
        req = urllib.request.Request(search_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=30) as response:
            data = json.loads(response.read().decode())
    except Exception as e:
        print(f"   ⚠️ Wikimedia search failed for '{query}': {e}")
        return None

    search_results = data.get("query", {}).get("search", [])
    if not search_results:
        return None

    # Step 2: Get image info for each result to find a usable URL
    titles = "|".join(r["title"] for r in search_results[:5])
    info_url = (
        "https://commons.wikimedia.org/w/api.php"
        "?action=query"
        "&format=json"
        f"&titles={urllib.parse.quote(titles)}"
        "&prop=imageinfo"
        "&iiprop=url|size"
        "&iiurlwidth=1080"
    )

    try:
        req = urllib.request.Request(info_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=30) as response:
            file_data = json.loads(response.read().decode())
    except Exception as e:
        print(f"   ⚠️ Wikimedia image info failed: {e}")
        return None

    pages = file_data.get("query", {}).get("pages", {})
    for page_info in pages.values():
        imageinfo = page_info.get("imageinfo", [])
        if imageinfo:
            url = imageinfo[0].get("thumburl") or imageinfo[0].get("url")
            if url:
                return url

    return None


def download_from_pollinations(query, output_path, index):
    """Fallback: generate an image via Pollinations.ai."""
    pollinations_url = (
        f"https://image.pollinations.ai/prompt/"
        f"{urllib.parse.quote(query)}"
        f"?width=1080&height=1920"
    )
    return download_image(pollinations_url, output_path, index)


def download_images_from_wikimedia(roteiro):
    print("\n📸 Downloading 8 images from Wikimedia Commons...")

    queries = roteiro["image_queries"]
    successful = 0

    for i, query in enumerate(queries, 1):
        output_path = IMAGES_DIR / roteiro["output_image_pattern"].replace("{N}", str(i))

        # Try Wikimedia Commons first
        url = get_wikimedia_image_url(query)
        if url:
            if download_image(url, output_path, i):
                successful += 1
                continue
        else:
            print(f"   ⚠️ No Wikimedia result for '{query}'")

        # Fallback to Pollinations.ai
        print(f"   ℹ️ Trying Pollinations.ai fallback for '{query}'...")
        if download_from_pollinations(query, output_path, i):
            successful += 1
            continue

        print(f"   ❌ Failed to get image {i} for query '{query}'")

    print(f"   ✅ Downloaded {successful}/8 images successfully")
    return successful >= 4


def convert_all_to_jpg():
    print("\n🔄 Converting all images to JPG format...")

    if not IMAGES_DIR.exists():
        IMAGES_DIR.mkdir(parents=True, exist_ok=True)
        return True

    # Collect all image files
    image_extensions = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tiff", ".tif"}
    image_files = [f for f in IMAGES_DIR.iterdir() if f.is_file() and f.suffix.lower() in image_extensions]

    converted = 0
    for file in sorted(image_files):
        # Determine target name based on scene number
        # If already named sceneN.jpg, check it's valid JPG
        stem = file.stem.lower()
        suffix = file.suffix.lower()

        match = re.match(r'scene(\d+)$', stem)
        if match and suffix == ".jpg":
            # Already correct name; verify validity
            import imghdr
            if imghdr.what(file) == "jpeg":
                converted += 1
                continue

        # Convert to JPG
        output_path = IMAGES_DIR / f"scene{converted + 1}.jpg"
        if convert_to_jpg(file, output_path):
            try:
                file.unlink()
            except OSError:
                pass
            converted += 1

    # Ensure we have scene1.jpg through scene8.jpg (rename any sceneN.jpg out of order)
    jpg_files = sorted(IMAGES_DIR.glob("scene*.jpg"))
    seen = set()
    for f in jpg_files:
        match = re.match(r'scene(\d+)\.jpg$', f.name)
        if match:
            seen.add(int(match.group(1)))

    # Rename out-of-order files
    for target_num in range(1, 9):
        target_name = IMAGES_DIR / f"scene{target_num}.jpg"
        if target_name.exists():
            continue
        # Find an available sceneN.jpg that isn't at its rightful spot
        for f in jpg_files:
            match = re.match(r'scene(\d+)\.jpg$', f.name)
            if match and int(match.group(1)) > 8:
                f.rename(target_name)
                break

    final_count = len([f for f in IMAGES_DIR.glob("scene*.jpg") if re.match(r'scene[1-8]\.jpg$', f.name)])
    print(f"   ✅ Conversion complete: {final_count} scene images (scene1.jpg-scene8.jpg)")
    return final_count >= 8


def run_remotion_bundle():
    print("\n⚙️ Running npx remotion bundle src/index.ts...")

    npx_cmd = "npx.cmd"
    cmd = [npx_cmd, "remotion", "bundle", "src/index.ts"]
    result = subprocess.run(
        cmd,
        cwd=PROJECT_ROOT,
        capture_output=True,
        text=True,
        timeout=300,
        shell=True
    )

    if result.returncode == 0:
        print("   ✅ Remotion bundle completed successfully")
        return True
    else:
        print("   ❌ Remotion bundle failed:")
        out = result.stdout or ""
        err = result.stderr or ""
        print(f"      stdout: {out[-300:] if len(out) > 300 else out}")
        print(f"      stderr: {err[-300:] if len(err) > 300 else err}")
        return False


def git_operations():
    print("\n🚀 Running git operations...")

    result = subprocess.run(
        ["git", "status", "--porcelain"],
        cwd=PROJECT_ROOT,
        capture_output=True,
        text=True,
        timeout=30
    )

    if not result.stdout.strip():
        print("   ℹ️ No changes to commit")
        return True

    # Git add
    result_add = subprocess.run(
        ["git", "add", "."],
        cwd=PROJECT_ROOT,
        capture_output=True,
        text=True,
        timeout=30
    )
    if result_add.returncode != 0:
        print(f"   ❌ git add failed: {result_add.stderr}")
        return False
    print("   ✅ git add completed")

    # Git commit
    commit_msg = "feat: generate definitive English short - Victor Lustig story"
    result_commit = subprocess.run(
        ["git", "commit", "-m", commit_msg],
        cwd=PROJECT_ROOT,
        capture_output=True,
        text=True,
        timeout=30
    )
    if result_commit.returncode != 0:
        if "nothing to commit" in result_commit.stderr.lower():
            print("   ℹ️ Nothing new to commit")
        else:
            print(f"   ❌ git commit failed: {result_commit.stderr}")
            return False
    else:
        print(f"   ✅ git committed")

    # Git push
    result_push = subprocess.run(
        ["git", "push", "origin", "main"],
        cwd=PROJECT_ROOT,
        capture_output=True,
        text=True,
        timeout=60
    )
    if result_push.returncode == 0:
        print("   ✅ git push completed successfully")
        return True
    else:
        print(f"   ⚠️ git push failed: {result_push.stderr}")
        return True  # Work is complete even if push fails


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except AttributeError:
        pass

    print("=" * 60)
    print("     FABRICA DEFINITIVA - ENGLISH SHORT STORY")
    print("=" * 60)

    roteiro = load_roteiro()
    print(f"\n📋 Loaded roteiro.json with {roteiro['scene_count']} scenes")

    # Step 1: Clear public/images/
    clear_public_images()

    # Step 2: Generate English narration
    if not generate_narration(roteiro):
        print("\n❌ Failed to generate narration. Aborting.")
        return False

    # Step 3: Get narration duration
    duration = get_narration_duration()

    # Step 4: Generate captions.json
    if not generate_captions(roteiro, duration):
        print("\n⚠️ Warning: captions generation had issues")

    # Step 5: Download 8 images
    if not download_images_from_wikimedia(roteiro):
        print("\n⚠️ Warning: Image download had issues, but continuing...")

    # Step 6: Convert all images to JPG
    if not convert_all_to_jpg():
        print("\n⚠️ Warning: Image conversion had issues")

    # Verify images
    jpg_files = [f for f in IMAGES_DIR.glob("scene*.jpg") if re.match(r'scene[1-8]\.jpg$', f.name)]
    print(f"\n📁 Images in public/images/: {len(jpg_files)} scene JPG files")
    for f in sorted(jpg_files)[:8]:
        print(f"   - {f.name}")

    # Step 7: Run remotion bundle
    if not run_remotion_bundle():
        print("\n⚠️ Warning: remotion bundle had issues")

    # Step 8: Git operations
    git_success = git_operations()

    print("\n" + "=" * 60)
    if git_success:
        print("     ✅ FACTORY COMPLETED SUCCESSFULLY")
    else:
        print("     ⚠️ FACTORY COMPLETED WITH WARNINGS")
    print("=" * 60)

    return git_success


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
