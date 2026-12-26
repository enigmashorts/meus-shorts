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

    words_data = []

    try:
        # Try generating with edge_tts using WordBoundary or SentenceBoundary
        communicate = edge_tts.Communicate(SCRIPT_TEXT, VOICE, boundary="WordBoundary")
        async for chunk in communicate.stream():
            if chunk["type"] == "WordBoundary":
                words_data.append({
                    "word": chunk["text"].strip("!?,."),
                    "start": chunk["offset"] / 10000, # edge-tts gives 100ns ticks
                    "end": (chunk["offset"] + chunk["duration"]) / 10000
                })

        # Save audio file
        await communicate.save(OUTPUT_FILE)
        print(f"Saved MP3 via edge_tts: {OUTPUT_FILE}")
    except Exception as e:
        print(f"Edge-tts boundary streaming failed: {e}. Falling back to standard generation.")
        communicate = edge_tts.Communicate(SCRIPT_TEXT, VOICE)
        await communicate.save(OUTPUT_FILE)

    # If edge-tts didn't provide word boundaries, use SentenceBoundary or proportional fallback
    if not words_data:
        print("Using proportional fallback for word boundaries...")
        total_words = len(SCRIPT_TEXT.split())
        WPM = 170
        total_duration_seconds = (total_words / WPM) * 60.0
        words_list = SCRIPT_TEXT.split()
        total_chars = sum(len(w) for w in words_list)
        current_time = 0.0

        for w in words_list:
            clean_w = w.strip("!?,.")
            duration = max(0.1, (len(clean_w) / total_chars) * (total_duration_seconds - 2.0))
            words_data.append({
                "word": clean_w,
                "start": round(current_time * 1000, 0),
                "end": round((current_time + duration) * 1000, 0)
            })
            pause = 0.0
            if w.endswith((".", "!", "?")):
                pause = 450
            elif w.endswith(","):
                pause = 250
            current_time += duration + (pause / 1000) + 0.04

    # Save to public/narration_words.json and public/captions.json
    with open(WORDS_FILE, "w", encoding="utf-8") as f:
        json.dump(words_data, f, ensure_ascii=False, indent=2)

    with open(CAPTIONS_FILE, "w", encoding="utf-8") as f:
        json.dump(words_data, f, ensure_ascii=False, indent=2)

    print(f"Saved words JSON: {WORDS_FILE} ({len(words_data)} entries)")
    print(f"Saved captions JSON: {CAPTIONS_FILE} ({len(words_data)} entries)")

if __name__ == "__main__":
    asyncio.run(generate_narration())
