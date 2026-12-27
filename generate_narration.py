#!/usr/bin/env python3
"""
Generate public/narration.mp3 + public/captions.json (and narration_words.json)
for the Santa Claus short, using edge-tts (pt-PT-DuarteNeural).

Accepts both WordBoundary and SentenceBoundary events:
- WordBoundary: used directly (exact ms timings).
- SentenceBoundary: the sentence start/duration is split proportionally by the
  number of letters of each word to compute exact ms start/end per word.
- If neither arrives, falls back to a proportional distribution over the real
  audio duration (estimated from MP3 byte count).

All timings are in MILLISECONDS, matching src/ModernViralShort.tsx
(interface WordBoundary { word: string; start: number; end: number; }).
"""
import asyncio
import edge_tts
import json
import os

SCRIPT_TEXT = (
    "Em 1925, durante a Exposição Internacional de Paris, Victor Lustig, um célebre vigarista eslovaco, leu nos jornais que a Torre Eiffel estava obsoleta e custava uma fortuna em manutenção. Ele chamou cinco comerciantes poderosos de Paris a uma reunião secreta no Hotel Crillon. Vestindo tuxedo e falando com autoridade de governo, Lustig apresentou projetos falsos que mostravam a Torre Eiffel marcada para demolição. Disse que o governo ia vender a estrutura como sucata, mas precisava de homens de confiança para o fazer. Os empresários, ansiosos para salvar o monumento icónico, competiram para oferecer o maior preço. O maior lance pertenceu a um homem de negócios influente. Lustig pegou o dinheiro, assinou os documentos e desapareceu. Quando a vítima percebeu que tinha sido enganado, Lustig já estava a bordo de um trem para Viena. Ele repetiu o golpe semanas depois com outro grupo de empresários, mas desta vez um dos compradores contactou a polícia de Paris, expõe o esquema. Lustig foi preso, mas conseguiu fugir da prisão de Bourges, voltou a ser recapturado e acabou os seus últimos anos na famosa prisão de Alcatraz. A sua história tornou-se lenda: o homem que vendeu a Torre Eiffel duas vezes e conseguiu sair impune."
)

OUTPUT_FILE = "public/narration.mp3"
WORDS_FILE = "public/narration_words.json"
CAPTIONS_FILE = "public/captions.json"
VOICE = "pt-PT-DuarteNeural"
RATE = "+0%"
VOLUME = "+0%"

# edge-tts default format is audio-24khz-48kbitrate-mono-mp3 => 48 kbit/s = 6000 bytes/s
MP3_BYTES_PER_SECOND = 6000.0
MIN_WORD_MS = 50.0


def ticks_to_ms(ticks):
    """edge-tts offsets/durations are in 100-nanosecond units: 1 ms = 10,000 ticks."""
    return ticks / 10000.0


def clean_word(word):
    return word.strip("!?,.;:()[]\"'")


def split_sentence_by_letters(sentence_text, start_ms, duration_ms):
    """Split a sentence's [start_ms, start_ms+duration_ms] window proportionally
    by the number of letters of each word -> exact ms start/end per word."""
    words = [clean_word(w) for w in sentence_text.split()]
    words = [w for w in words if w]
    if not words:
        return []
    total_letters = sum(len(w) for w in words)
    entries = []
    current = float(start_ms)
    for w in words:
        if total_letters > 0:
            word_ms = duration_ms * (len(w) / total_letters)
        else:
            word_ms = duration_ms / len(words)
        entries.append({
            "word": w,
            "start": round(current, 1),
            "end": round(current + word_ms, 1),
        })
        current += word_ms
    return entries


def proportional_fallback(raw_words, total_ms):
    """Distribute total_ms across all words proportionally by letters."""
    words = [clean_word(w) for w in raw_words]
    words = [w for w in words if w]
    total_letters = sum(len(w) for w in words)
    entries = []
    current = 0.0
    for w in words:
        word_ms = (total_ms * len(w) / total_letters) if total_letters else total_ms / len(words)
        entries.append({
            "word": w,
            "start": round(current, 1),
            "end": round(current + word_ms, 1),
        })
        current += word_ms
    return entries


async def generate_audio():
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    print(f"Generating narration with voice: {VOICE}")
    print(f"Script length: {len(SCRIPT_TEXT)} characters")

    word_boundaries = []   # exact per-word events
    sentence_boundaries = []  # whole-sentence events
    audio_chunks = []

    # One single stream pass: collect audio data AND boundary events together.
    communicate = edge_tts.Communicate(SCRIPT_TEXT, VOICE, rate=RATE, volume=VOLUME)
    async for chunk in communicate.stream():
        ctype = chunk.get("type")
        if ctype == "audio":
            audio_chunks.append(chunk["data"])
        elif ctype == "WordBoundary":
            word = clean_word(chunk["text"])
            if not word:
                continue
            start_ms = ticks_to_ms(chunk["offset"])
            end_ms = ticks_to_ms(chunk["offset"] + chunk["duration"])
            word_boundaries.append({
                "word": word,
                "start": round(start_ms, 1),
                "end": round(max(end_ms, start_ms + MIN_WORD_MS), 1),
            })
        elif ctype == "SentenceBoundary":
            sentence_boundaries.append({
                "text": chunk["text"],
                "start": ticks_to_ms(chunk["offset"]),
                "duration": ticks_to_ms(chunk["duration"]),
            })

    if not audio_chunks:
        raise RuntimeError("edge-tts returned no audio data.")

    # Save the MP3 collected from the same stream that produced the boundaries,
    # so audio and captions are guaranteed to match.
    with open(OUTPUT_FILE, "wb") as f:
        f.write(b"".join(audio_chunks))
    audio_bytes = sum(len(c) for c in audio_chunks)
    print(f"Saved MP3 via edge_tts: {OUTPUT_FILE} ({audio_bytes} bytes)")

    # Decide which boundary data to use.
    if word_boundaries:
        words_data = word_boundaries
        print(f"Used WordBoundary events: {len(words_data)} words")
    elif sentence_boundaries:
        words_data = []
        for s in sentence_boundaries:
            words_data.extend(
                split_sentence_by_letters(s["text"], s["start"], s["duration"])
            )
        print(f"Used SentenceBoundary events split by letters: {len(words_data)} words")
    else:
        total_ms = (audio_bytes / MP3_BYTES_PER_SECOND) * 1000.0
        words_data = proportional_fallback(SCRIPT_TEXT.split(), total_ms)
        print(f"No boundary events; proportional fallback over {total_ms:.0f} ms: "
              f"{len(words_data)} words")

    with open(WORDS_FILE, "w", encoding="utf-8") as f:
        json.dump(words_data, f, ensure_ascii=False, indent=2)
    with open(CAPTIONS_FILE, "w", encoding="utf-8") as f:
        json.dump(words_data, f, ensure_ascii=False, indent=2)

    print(f"Saved words JSON: {WORDS_FILE} ({len(words_data)} entries)")
    print(f"Saved captions JSON: {CAPTIONS_FILE} ({len(words_data)} entries)")
    if words_data:
        print(f"Last word ends at {words_data[-1]['end']} ms")


if __name__ == "__main__":
    asyncio.run(generate_audio())
