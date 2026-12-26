description: Cria um novo YouTube Short completo a partir de um tema ou guião
argument-hint: [tema ou historia do video]
---

Cria um novo YouTube Short em Português de Portugal (pt-PT) sobre: $ARGUMENTS

Segue obrigatoriamente estes passos por ordem, sem criar loops nem usar ScheduleWakeup:
1. Escreve um guião curto e envolvente em Português de Portugal (30 a 40 segundos, frases curtas com gancho inicial forte).
2. Apaga TODOS os ficheiros de imagem antigos dentro da pasta public/ (.jpg, .jpeg, .png, .webp) para nunca misturar imagens de vídeos anteriores.
3. Atualiza generate_narration.py com o novo texto em Português e corre-o para gerar public/narration.mp3 e public/captions.json.
4. Atualiza download_images.py para pesquisar na API da Wikimedia Commons (https://commons.wikimedia.org/w/api.php) com User-Agent "MeusShortsBot/1.0" e descarregar 8 imagens reais e nítidas (mais de 20 KB cada) adequadas às cenas, usando termos simples em inglês. Corre o script para guardar as imagens em public/.
5. Garante que src/ModernViralShort.tsx lê as novas imagens em public/ via staticFile(), sincroniza as legendas em milissegundos com public/captions.json e não tem sons de transição ruidosos.
6. Valida o projeto correndo "npx remotion bundle src/index.ts" (NUNCA corra npx remotion render).
7. Faz git add -A, git commit -m "Novo short: $ARGUMENTS" e git push origin main para renderizar no GitHub Actions.