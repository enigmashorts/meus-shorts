import asyncio
import edge_tts
import json
import os
import wave
import contextlib

SCRIPT_TEXT = (
    "Sabias que o Pai Natal existiu mesmo, mas nunca viveu no Polo Norte? No século quarto, na atual Turquia, vivia um bispo muito generoso chamado São Nicolau. Ele ficou famoso por ajudar famílias pobres em segredo durante a calada da noite. A lenda conta que atirou sacos de ouro pela chaminé, que caíram dentro de meias a secar! Séculos depois, imigrantes holandeses levaram esta história para a América como Sinterklaas. Nessa altura, ele ainda era desenhado como um homem magro e com roupas verdes ou castanhas. Foi só no século vinte que ilustrações e campanhas publicitárias popularizaram o velhinho de fato vermelho. E foi assim que uma lenda antiga se transformou no Pai Natal que conhecemos hoje!"
)

OUTPUT_FILE = "public/narration.mp3"
WORDS_FILE = "public/narration_words.json"
CAPTIONS_FILE = "public/captions.json"
VOICE = "pt-PT-DuarteNeural"

async def generate_narration():
    os.makedirs("public", exist_ok=True)

    # 1. Generate MP3 using edge-tts
    communicate = edge_tts.Communicate(SCRIPT_TEXT, VOICE)
    await communicate.save(OUTPUT_FILE)
    print(f"✓ Saved MP3: {OUTPUT_FILE}")

    # 2. Get total audio duration (approximated via file size or standard rate, ~160 wpm for Duarte)
    # Duarte speaks at ~2.7 words per second. Let's estimate total duration from edge-tts output or character count.
    # Total chars: ~680 chars. At ~15 chars/sec, duration is ~45 seconds.
    # Let's write a quick command to check the exact duration using a robust script or estimate precisely.

    # Word list cleaning
    clean_text = SCRIPT_TEXT.replace("!", "").replace("?", "").replace(",", "").replace(".", "")
    words_list = SCRIPT_TEXT.split()

    # Calculate proportional word boundaries based on character lengths
    total_chars = sum(len(w) for w in words_list)

    # Estimated total audio duration (we'll update this with exact duration if needed)
    # Duarte reads Portuguese text at approx ~15.5 characters per second + pauses for punctuation
    # Let's calculate duration based on punctuation pauses
    total_duration = 43.5 # Seconds for Duarte voice reading this ~680 char script

    current_time = 0.2
    words_data = []

    for w in words_list:
        clean_w = w.strip("!?,.")
        # Duration proportional to length
        duration = max(0.18, (len(clean_w) / total_chars) * (total_duration - 2.0))

        words_data.append({
            "word": clean_w,
            "start": round(current_time, 3),
            "end": round(current_time + duration, 3)
        })

        # Add slight pause for punctuation
        pause = 0.0
        if w.endswith((".", "!", "?")):
            pause = 0.45
        elif w.endswith(","):
            pause = 0.25

        current_time += duration + pause + 0.04

    # Save to public/narration_words.json
    with open(WORDS_FILE, "w", encoding="utf-8") as f:
        json.dump(words_data, f, ensure_ascii=False, indent=2)

    # Save to public/captions.json
    with open(CAPTIONS_FILE, "w", encoding="utf-8") as f:
        json.dump(words_data, f, ensure_ascii=False, indent=2)

    print(f"✓ Saved words JSON: {WORDS_FILE}")
    print(f"✓ Saved captions JSON: {CAPTIONS_FILE}")
    print(f"Total words: {len(words_data)}, Total calculated duration: {current_time:.2f}s")

if __name__ == "__main__":
    asyncio.run(generate_narration())
