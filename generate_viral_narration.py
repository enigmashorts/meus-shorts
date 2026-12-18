#!/usr/bin/env python3
"""
Generate narration audio for the viral stickman short recreation using edge-tts.
Uses pt-PT-DuarteNeural voice for Portuguese (Portugal) narration.
"""
import asyncio
import edge_tts
import os

SCRIPT_TEXT = (
    "Esses shorts animados de Stickman estão dominando completamente o YouTube agora. "
    "A AI Faceless estão puxando milhões de views e fazendo milhares de dólares todo santo mês com esse estilo exato. E aí? "
    "Aqui é o Hendrick, seja bem-vindo. "
    "Agora, se você pesquisar como fazer esses vídeos, todo mundo te manda usar Blender, Cloud Code ou Cloud AI, principalmente o Cloud. "
    "O problema é que o plano pago do Cloud é caro e o plano grátis é restritivo demais. É por isso que hoje eu vou te mostrar como fazer isso usando o Gemini. "
    "Uma coisa que ninguém mais tá ensinando ainda. O Google acabou de lançar um modelo novo enorme, o Gemini 3 Neon. "
    "E esse vídeo que você tá vendo na tela agora foi criado com o Gemini, acredite se quiser. "
    "Zero Cloud ou Cloud Code foi usado aqui. "
    "Passo um, abre a Skill Stickman Video Director. Em disso, ela inclui o arquivo de prompt mais importante, o AI Master Playbook V2, que já tem o fluxo inteiro passo a passo embutido. "
    "O link da Skill tá aqui embaixo na descrição. "
    "Passo dois, configurar o fluxo no Gemini e gerar as ideias de história. Você vai ver duas opções aqui, Chat e Task. "
    "Pode trocar para Task. Clica no 4 Neon porque ele é o modelo mais poderoso para esse fluxo. "
    "Agora, clica no ícone de mais e seleciona Upload Files. Aqui sobe dois arquivos, o AI Master Playbook V2 e o Skill.md. "
    "Por enquanto, é só digitar Next e enviar para passar para a fase dois, onde você vai receber 10 ideias de história virais. "
    "Melhor ainda, o Gemini te diz qual ideia tem mais chance. Bem aqui, nas duas escolhas principais dele para potencial viral, o Gemini destaca a número um, O exército que voltou com um homem a mais. "
    "Passo três, gerar o roteiro da narração a partir do tema escolhido. Então eu vou com a ideia exata que o Gemini recomendou. "
    "Eu só copio e colo bem aqui. Depois a gente coloca a duração 45 a 60 segundos, define o idioma como inglês e clica em enviar. "
    "Uns segundos depois, dá para ver que ele gerou dois roteiros de narração, os dois bem nessa faixa de 45 a 60 segundos. "
    "Passo quatro, gerar o áudio no Eleven Labs a partir do roteiro da narração. Então copia esse roteiro de narração e vai para o site do Eleven Labs. "
    "De lá, clica em Text to Speech. Depois, cola o seu roteiro bem aqui e escolhe o seu personagem de voz favorito da lista. "
    "Como você pode ver, ele cria duas gerações de áudio. Escuta as duas e baixa a que soar melhor para você. "
    "Passo cinco, renderizar o vídeo final. Clica no ícone mais, seleciona upload files e sobe o áudio da narração, o tri.mod e o ponto js e o ti.ts. "
    "Quando todos os arquivos terminarem de subir, é só clicar em enviar. Agora, depois de mais ou menos uma hora e meia, você recebe o seu vídeo final renderizado. "
    "Segura aí que no final eu te mostro um atalho para essa parte. "
    "Passo seis, criar o título, a descrição e a thumbnail. E como você pode ver bem aqui, a nossa thumbnail tá prontinha também. "
    "E lembra do atalho que eu te prometi lá na hora do render? É o Thunder. "
    "Você cola o roteiro, clica em criar vídeo e ele faz a animação de bonequinho no modo viral com cada frase virando uma cena. "
    "A vídeo sai no estilo do Thunder, com a cara dele e já sai pronto para postar no YouTube e monetizar em dólar. "
    "O cadastro é gratuito e o link do cadastro gratuito do Thunder tá na descrição. "
    "Né? Se esse vídeo te ajudou, se inscreve e ativa o sininho, porque o próximo já vem com mais uma skill grátis para você."
)

OUTPUT_FILE = "public/narration_viral_short.mp3"
VOICE = "pt-PT-DuarteNeural"
RATE = "+0%"
VOLUME = "+0%"

async def generate_audio():
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    print(f"Generating narration with voice: {VOICE}")
    print(f"Script length: {len(SCRIPT_TEXT)} characters")

    communicate = edge_tts.Communicate(SCRIPT_TEXT, VOICE, rate=RATE, volume=VOLUME)
    await communicate.save(OUTPUT_FILE)

    print(f"\nAudio saved to: {OUTPUT_FILE}")
    print("Done!")

if __name__ == "__main__":
    asyncio.run(generate_audio())
