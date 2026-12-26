import asyncio
import edge_tts
import json
import os

SCRIPT_TEXT = (
    "Sabias que o Pai Natal existiu, mas nunca viveu no Polo Norte? No século IV, na actual Turquia, vivia um bispo generoso chamado São Nicolau. Ele ajudava famílias pobres em segredo durante a calada da noite. A lenda conta que atirou sacos de ouro pela chaminé, que caíram dentro de meias a secar! Séculos depois, imigrantes holandeses levaram esta história para a América como Sinterklaas. Nessa altura, ele ainda era desenhado como um homem magro com roupas verdes ou castanhas. Foi só no século XX que ilustrações e campanhas publicitárias popularizaram o velhinho de fato vermelho. E assim se transformou uma lenda antiga no Pai Natal que conhecemos hoje."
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
    print(f"Saved MP3: {OUTPUT_FILE}")

    # 2. Get approximate duration from text length (WPM calculation)
    # This avoids the wave.open() issue with MP3 files
    total_words = len(SCRIPT_TEXT.split())
    # Portuguese (PT-PT) average speaking rate
    WPM = 170
    total_duration_seconds = (total_words / WPM) * 60.0
    print(f"Estimated audio duration: {total_duration_seconds:.2f}s (based on {total_words} words @ {WPM} WPM)")

    # 3. Word list cleaning
    clean_text = SCRIPT_TEXT.replace("!", "").replace("?", "").replace(",", "").replace(".", "")
    words_list = SCRIPT_TEXT.split()

    # 4. Calculate proportional word boundaries based on character lengths
    total_chars = sum(len(w) for w in words_list)

    # 5. Calculate duration based on estimated audio duration
    total_duration = total_duration_seconds
    current_time = 0.0

    words_data = []

    for w in words_list:
        clean_w = w.strip("!?,.")
        # Duration proportional to length
        duration = max(0.1, (len(clean_w) / total_chars) * (total_duration - 2.0))

        words_data.append({
            "word": clean_w,
            "start": round(current_time * 1000, 0),  # Convert to milliseconds
            "end": round((current_time + duration) * 1000, 0)  # Convert to milliseconds
        })

        # Add slight pause for punctuation
        pause = 0.0
        if w.endswith((".", "!", "?")):
            pause = 450  # 0.45 seconds in ms
        elif w.endswith(","):
            pause = 250  # 0.25 seconds in ms

        current_time += duration + (pause / 1000) + 0.04  # 0.04s = 40ms

    # Save to public/narration_words.json
    with open(WORDS_FILE, "w", encoding="utf-8") as f:
        json.dump(words_data, f, ensure_ascii=False, indent=2)

    # Save to public/captions.json (same format)
    with open(CAPTIONS_FILE, "w", encoding="utf-8") as f:
        json.dump(words_data, f, ensure_ascii=False, indent=2)

    print(f"Saved words JSON: {WORDS_FILE}")
    print(f"Saved captions JSON: {CAPTIONS_FILE}")
    print(f"Total words: {len(words_data)}, Total calculated duration: {current_time/1000:.2f}s")

if __name__ == "__main__":
    asyncio.run(generate_narration())