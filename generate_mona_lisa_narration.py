#!/usr/bin/env python3
"""
Generate narration audio for the Mona Lisa heist video (pt-PT).
Uses edge-tts at normal speed (+0%) with WordBoundary boundary mode to get exact word timing.
Audio is saved to public/narration.mp3 plus word boundaries to public/narration_words.json.
Word boundaries from edge-tts are at natural speech timing, so they are scaled to match
the actual MP3 duration.
"""
import asyncio
import edge_tts
import json
import os
import subprocess

# Short, punchy Portuguese script for a ~30 second video
SCRIPT_TEXT = (
    "Sabias que a Mona Lisa nem sempre foi famosa? "
    "Em 1911, Vincenzo Peruggia, um funcionário do museu, roubou-a do Louvre simplesmente escondendo-a debaixo do casaco. "
    "O quadro ficou desaparecido por dois anos, tornando-se uma sensação mundial. "
    "Peruggia foi apanhado quando tentou vendê-la em Itália, e a obra-prima regressou finalmente a casa."
)

OUTPUT_FILE = "public/narration.mp3"
WORD_JSON = "public/narration_words.json"
VOICE = "pt-PT-DuarteNeural"
RATE = "+0%"  # Normal speed for the narration


async def generate_with_word_metadata():
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)

    print(f"Generating narration with voice: {VOICE} and rate: {RATE}")
    print(f"Script: {SCRIPT_TEXT}")

    communicate = edge_tts.Communicate(
        SCRIPT_TEXT,
        VOICE,
        rate=RATE,
        volume="+0%",
        boundary="WordBoundary",
    )

    # Save audio and word boundary metadata
    await communicate.save(OUTPUT_FILE, metadata_fname=WORD_JSON)

    # Get actual MP3 duration using ffprobe
    r = subprocess.run(
        ["ffprobe", "-v", "quiet", "-show_entries", "format=duration",
         "-of", "default=nw=1", OUTPUT_FILE],
        capture_output=True,
        text=True,
    )
    mp3_dur = float(r.stdout.strip().split("=")[-1].strip()) if "=" in r.stdout else 0
    print(f"Actual MP3 duration: {mp3_dur:.3f}s")

    # Read word boundary metadata (JSON lines)
    raw_words = []
    with open(WORD_JSON, "r", encoding="utf-8") as f:
        for line in f:
            if line.strip():
                obj = json.loads(line)
                if obj.get("type") == "WordBoundary":
                    raw_words.append({
                        "word": obj["text"],
                        "offset": obj["offset"],       # microseconds
                        "duration": obj["duration"],   # microseconds
                    })

    # Scale word boundaries to actual MP3 duration
    if raw_words:
        last_raw_end = (raw_words[-1]["offset"] + raw_words[-1]["duration"]) / 1e6
        scale = mp3_dur / last_raw_end
        print(f"Scaling word boundaries by factor: {scale:.6f}")

    # Convert to seconds with start/end times, scaled to actual MP3 duration
    cleaned = []
    for b in raw_words:
        start = round(b["offset"] / 1e6 * scale, 3)
        end = round((b["offset"] + b["duration"]) / 1e6 * scale, 3)
        cleaned.append({
            "word": b["word"],
            "start": start,
            "end": end,
        })

    total_duration = cleaned[-1]["end"] if cleaned else mp3_dur
    print(f"\nTotal audio duration: {total_duration:.2f}s")

    # Print all boundaries
    for i, b in enumerate(cleaned):
        print(f"  {i+1}. '{b['word']}' -> {b['start']:.2f}s - {b['end']:.2f}s")

    # Save clean JSON array (list of words with start/end times)
    with open(WORD_JSON, "w", encoding="utf-8") as f:
        json.dump(cleaned, f, ensure_ascii=False, indent=2)

    print(f"\nClean JSON array saved to: {WORD_JSON}")
    print(f"Total words: {len(cleaned)}")


if __name__ == "__main__":
    asyncio.run(generate_with_word_metadata())