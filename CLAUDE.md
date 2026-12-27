# Technical Rules - Projeto Shorts

- Never run `npx remotion render` nor use the `remotion-render` skill.
- Validate changes always with `npx remotion bundle src/index.ts`.
- Keep the composition ID as `ModernViralShort` in `src/Root.tsx`.
- Store all video and audio files in the `public/` folder and use `staticFile()`.
- Send changes for cloud rendering with `git add`, `git commit` and `git push origin main`.
- **Default language: English (voice en-US-ChristopherNeural)**. All narration, captions, and text content default to English unless explicitly overridden.
- **src/ folder prohibition**: No file modifications allowed inside `src/`. The `src/` directory is auto-generated and any changes will be overwritten by the factory. Do not edit files in `src/` directly — the factory regenerates them from `public/` assets and `roteiro.json`. **Exception**: `src/ModernViralShort.tsx` is configured to always use `images/scene1.jpg` to `images/scene8.jpg` from the `public/` folder and must not be changed to point to other filenames.
- **Never use the ScheduleWakeup tool or create automatic monitoring loops**. Execute tasks once and terminate.
- **Never use the ScheduleWakeup tool or create automatic loops**.
