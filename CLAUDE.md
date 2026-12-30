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

# Additional Project Documentation

## roteiro.json Requirements

The `roteiro.json` file must contain specific, era-accurate English search queries for scenes 1 to 8. Each query should be crafted to yield historically or visually appropriate images from the Openverse API (primary) or Wikimedia Commons (fallback).

### Format

```json
{
  "image_queries": [
    "query for scene 1",
    "query for scene 2",
    "query for scene 3",
    "query for scene 4",
    "query for scene 5",
    "query for scene 6",
    "query for scene 7",
    "query for scene 8"
  ]
}
```

### Guidelines

- **Historical topics**: Include year/era in the query for better results (e.g., "Hiroshima atomic bomb 1945", "Tsutomu Yamaguchi 1945").
- **Modern topics**: Use clear visual subjects that describe what should appear in the scene.
- **Width requirement**: All target images should be at least 800px wide when possible; the factory validates this.
- **Uniqueness**: Each query should produce a distinct image; avoid duplicate search terms.
- **Language**: All queries must be in English for Openverse/Wikimedia compatibility.

### Example (Historical - Tsutomu Yamaguchi story)**

```json
"image_queries": [
    "Tsutomu Yamaguchi portrait 1940s",
    "Hiroshima atomic bomb cloud",
    "Tsutomu Yamaguchi burns",
    "Nagasaki atomic bomb blast",
    "Tsutomu Yamaguchi older",
    "Hiroshima Peace Memorial",
    "Nagasaki Peace Park",
    "Tsutomu Yamaguchi certificate"
]
```

### Example (Modern topic)**

```json
"image_queries": [
    "sunset over city skyline",
    "people working at computers",
    "modern architecture downtown",
    "sunset beach panorama",
    "street food market",
    "technology conference",
    "digital illustration abstract",
    "night city lights"
]
```