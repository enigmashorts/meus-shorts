#!/usr/bin/env python3
import asyncio
import edge_tts
import os

SCRIPT_TEXT = "Sabias que o Pai Natal existiu mesmo, mas nunca viveu no Polo Norte? No século quarto, na atual Turquia, vivia um bispo muito generoso chamado São Nicolau. Ele ficou famoso por ajudar famílias pobres em segredo durante a calada da noite. A lenda conta que atirou sacos de ouro pela chaminé, que caíram dentro de meias a secar! Séculos depois, imigrantes holandeses levaram esta história para a América como Sinterklaas. Nessa altura, ele ainda era desenhado como um homem magro e com roupas verdes ou castanhas. Foi só no século vinte que ilustrações e campanhas publicitárias popularizaram o velhinho de fato vermelho. E foi assim que uma lenda antiga se transformou no Pai Natal que conhecemos hoje!"

OUTPUT_FILE = "public/narration.mp3"
VOICE = "pt-PT-DuarteNeural"
RATE = "+0%"
VOLUME = "+0%"

async def generate_audio():
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    print(f"Generating narration with voice: {VOICE}")
    communicate = edge_tts.Communicate(SCRIPT_TEXT, VOICE, rate=RATE, volume=VOLUME)
    await communicate.save(OUTPUT_FILE)
    print(f"\nAudio saved to: {OUTPUT_FILE}")

if __name__ == "__main__":
    asyncio.run(generate_audio())
