#!/usr/bin/env python3
"""
Generate narration audio for the Mona Lisa heist video (30 seconds, pt-PT).
Uses edge-tts with WordBoundary boundary mode to get exact word timing,
and saves the audio to public/narration.mp3 plus word boundaries to
public/narration_words.json.
"""
import asyncio
import edge_tts
import json
import os

# Short, punchy Portuguese script for a ~30 second video
SCRIPT_TEXT = (
    "Em 1911, Vincenzo Peruggia roubou a Mona Lisa. "
    "A polícia recuperou-a e devolveu-a ao Louvre."
)

OUTPUT_FILE = "public/narration.mp3"
WORD_JSON = "public/narration_words.json"
VOICE = "pt-PT-DuarteNeural"
RATE = "+500%"  # Fast rate to fit 30 seconds

async def generate_with_word_metadata():
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    
    print(f"Generating narration with voice: {VOICE} and rate: {RATE}")
    print(f"Script: {SCRIPT_TEXT}")
    
    communicate = edge_tts.Communicate(
        SCRIPT_TEXT, 
        VOICE, 
        rate=RATE, 
        volume="+0%",
        boundary="WordBoundary"
    )
    
    # Save audio and word boundary metadata
    await communicate.save(OUTPUT_FILE, metadata_fname=WORD_JSON)
    
    print(f"\nAudio saved to: {OUTPUT_FILE}")
    
    # Read word boundary metadata (JSON lines)
    word_boundaries = []
    with open(WORD_JSON, 'r', encoding='utf-8') as f:
        for line in f:
            if line.strip():
                obj = json.loads(line)
                if obj.get("type") == "WordBoundary":
                    word_boundaries.append({
                        "word": obj["text"],
                        "offset": obj["offset"],
                        "duration": obj["duration"]
                    })
    
    print(f"Total words: {len(word_boundaries)}")
    
    # Convert to seconds with start/end times
    cleaned = []
    for b in word_boundaries:
        cleaned.append({
            "word": b["word"],
            "start": round(b["offset"] / 1_000_000, 3),
            "end": round((b["offset"] + b["duration"]) / 1_000_000, 3)
        })
    
    total_duration = cleaned[-1]["end"] if cleaned else 0
    print(f"Total audio duration: {total_duration:.2f}s")
    
    # Print all boundaries
    for i, b in enumerate(cleaned):
        print(f"  {i+1}. '{b['word']}' -> {b['start']:.2f}s - {b['end']:.2f}s")
    
    # Save clean JSON array (list of words with start/end times)
    with open(WORD_JSON, 'w', encoding='utf-8') as f:
        json.dump(cleaned, f, ensure_ascii=False, indent=2)
    
    print(f"\nClean JSON array saved to: {WORD_JSON}")
    print(f"Total words: {len(cleaned)}")

if __name__ == "__main__":
    asyncio.run(generate_with_word_metadata())
