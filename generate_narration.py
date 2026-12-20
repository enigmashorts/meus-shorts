#!/usr/bin/env python3
"""
Generate narration audio for the new 55-second viral short using edge-tts.
Uses pt-PT-DuarteNeural voice for Portuguese (Portugal) narration.
"""
import asyncio
import edge_tts
import os

# Full script text extracted from SUBTITLE_WORDS in NewShortComposition.tsx
SCRIPT_TEXT = (
    "Apenas 5% das pessoas conseguem enriquecer. O resto desiste. "
    "Porquê? Não é sorte. Nem inteligência. É o teu cérebro. "
    "Ele quer segurança. Não risco. Por isso trabalhas grátis. "
    "Mas os 5% fazem o oposto. Eles pagam para aprender. "
    "Compra tempo. Não coisas. Contrata mentores. Não amigos que te travam. "
    "1% melhor por dia. Em um ano és 37x melhor. A matemática não mente. "
    "Vai doer. Vais estar sozinho. Vão rir. Mas no final tu vences. "
    "O segredo não é trabalhar duro. É trabalhar diferente. Enquanto eles dormem... "
    "Tu constróis o futuro. Que lado escolhes hoje? Decide o teu 1%. "
    "Os 5% esperam por ti."
)

OUTPUT_FILE = "public/narration_new_short.mp3"
VOICE = "pt-PT-DuarteNeural"
RATE = "+0%"  # Normal speed
VOLUME = "+0%"  # Normal volume

async def generate_audio():
    """Generate the narration audio file."""
    # Ensure output directory exists
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)

    print(f"Generating narration with voice: {VOICE}")
    print(f"Script length: {len(SCRIPT_TEXT)} characters")
    print(f"Script: {SCRIPT_TEXT}")

    communicate = edge_tts.Communicate(SCRIPT_TEXT, VOICE, rate=RATE, volume=VOLUME)
    await communicate.save(OUTPUT_FILE)

    print(f"\nAudio saved to: {OUTPUT_FILE}")
    print("Done!")

if __name__ == "__main__":
    asyncio.run(generate_audio())