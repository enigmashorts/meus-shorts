# Regras Técnicas do Projeto

- Nunca correr `npx remotion render` nem usar a skill `remotion-render`.
- Validar alterações sempre com `npx remotion bundle src/index.ts`.
- Manter o ID da composição como `ModernViralShort` em `src/Root.tsx`.
- Guardar todos os ficheiros de imagem e áudio na pasta `public/` e usar `staticFile()`.
- Enviar alterações para renderizar na nuvem com `git add`, `git commit` e `git push origin main`.
- NUNCA usar a ferramenta ScheduleWakeup nem criar loops de monitorização automática. Executa as tarefas uma única vez e termina.
- NUNCA usar a ferramenta ScheduleWakeup nem criar loops automáticos.
