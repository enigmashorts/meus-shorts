import asyncio
import json
import edge_tts
from edge_tts import Communicate

SCRIPT_TEXT = "Sabias que o Pai Natal existiu mesmo, mas nunca viveu no Polo Norte? No século quarto, na atual Turquia, vivia um bispo muito generoso chamado São Nicolau. Ele ficou famoso por ajudar famílias pobres em segredo durante a calada da noite. A lenda conta que atirou sacos de ouro pela chaminé, que caíram dentro de meias a secar! Séculos depois, imigrantes holandeses levaram esta história para a América como Sinterklaas. Nessa altura, ele ainda era desenhado como um homem magro e com roupas verdes ou castanhas. Foi só no século vinte que ilustrações e campanhas publicitárias popularizaram o velhinho de fato vermelho. E foi assim que uma lenda antiga se transformou no Pai Natal que conhecemos hoje!"
VOICE = "pt-PT-DuarteNeural"
OUTPUT_FILE = "public/narration.mp3"
CAPTIONS_FILE = "public/captions.json"

async def sync():
    communicate = Communicate(SCRIPT_TEXT, VOICE)
    subtitles = []
    audio_data = bytearray()

    async for i in communicate.stream():
        if i["type"] == "WordBoundary":
            start_ms = i["offset"] / 10000
            end_ms = start_ms + (i["duration"] / 10000)
            subtitles.append({
                "word": i["text"],
                "start": round(start_ms, 0),
                "end": round(end_ms, 0)
            })
        elif i["type"] == "audio":
            audio_data.extend(i["data"])

    with open(CAPTIONS_FILE, "w", encoding="utf-8") as f:
        json.dump(subtitles, f, ensure_ascii=False, indent=2)

    with open(OUTPUT_FILE, "wb") as f:
        f.write(audio_data)
    print("Captions synced and narration saved.")

if __name__ == "__main__":
    asyncio.run(sync())
