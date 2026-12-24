import json

captions = [
    {"text": "Sabias que o Pai Natal existiu mesmo,", "start": 0, "end": 3},
    {"text": "mas nunca viveu no Polo Norte?", "start": 3, "end": 6},
    {"text": "No século quarto, na atual Turquia,", "start": 6, "end": 9},
    {"text": "vivia um bispo muito generoso", "start": 9, "end": 12},
    {"text": "chamado São Nicolau.", "start": 12, "end": 14},
    {"text": "Ele ficou famoso por ajudar", "start": 14, "end": 17},
    {"text": "famílias pobres em segredo", "start": 17, "end": 20},
    {"text": "durante a calada da noite.", "start": 20, "end": 23},
    {"text": "A lenda conta que atirou", "start": 23, "end": 26},
    {"text": "sacos de ouro pela chaminé,", "start": 26, "end": 29},
    {"text": "que caíram dentro de meias a secar!", "start": 29, "end": 33},
    {"text": "Séculos depois, imigrantes holandeses", "start": 33, "end": 37},
    {"text": "levaram esta história", "start": 37, "end": 39},
    {"text": "para a América como Sinterklaas.", "start": 39, "end": 43},
    {"text": "Nessa altura, ele ainda era desenhado", "start": 43, "end": 47},
    {"text": "como um homem magro", "start": 47, "end": 49},
    {"text": "e com roupas verdes ou castanhas.", "start": 49, "end": 53},
    {"text": "Foi só no século vinte que", "start": 53, "end": 56},
    {"text": "ilustrações e campanhas publicitárias", "start": 56, "end": 60},
    {"text": "popularizaram o velhinho", "start": 60, "end": 62},
    {"text": "de fato vermelho.", "start": 62, "end": 64},
    {"text": "E foi assim que uma lenda antiga", "start": 64, "end": 68},
    {"text": "se transformou no Pai Natal", "start": 68, "end": 71},
    {"text": "que conhecemos hoje!", "start": 71, "end": 74}
]

with open("public/captions.json", "w", encoding="utf-8") as f:
    json.dump(captions, f, ensure_ascii=False, indent=2)
