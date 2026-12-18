# Viral Recreator Pipeline

Analyze viral videos (Reels/Shorts/TikTok) and automatically recreate them as Remotion compositions in the viral stickman style.

## Pipeline Overview

```
Video URL/File → yt-dlp → ffmpeg (frames+audio) → Gemini 1.5 Pro → Composition.tsx → Remotion Render
```

## Quick Start

### Prerequisites

```bash
# System dependencies
# Windows: scoop install ffmpeg yt-dlp python edge-tts
# Mac: brew install ffmpeg yt-dlp python && pip install edge-tts
# Linux: apt install ffmpeg && pip install yt-dlp edge-tts

# Node dependencies (already in project)
npm install @google/generative-ai
```

### Configuration

Set your Gemini API key:
```bash
# Windows PowerShell
$env:GEMINI_API_KEY="your-api-key-here"

# Or create .env file
echo "GEMINI_API_KEY=your-api-key-here" > .env
```

Get API key at: https://aistudio.google.com/apikey

### Usage

```bash
# Full pipeline from Instagram Reel
npx ts-node src/viral-recreator/analyze-and-recreate.ts "https://www.instagram.com/reel/ABC123/"

# From TikTok
npx ts-node src/viral-recreator/analyze-and-recreate.ts "https://www.tiktok.com/@user/video/1234567890"

# From local video file
npx ts-node src/viral-recreator/analyze-and-recreate.ts --video-path ./my-video.mp4 --skip-download

# Analyze multiple reference videos for patterns
npx ts-node src/viral-recreator/analyze-and-recreate.ts --video-path ./main.mp4 --reference-videos ./ref1.mp4 ./ref2.mp4

# Dry run (see what would happen)
npx ts-node src/viral-recreator/analyze-and-recreate.ts "https://instagram.com/reel/xxx" --dry-run

# Skip rendering (just generate composition)
npx ts-node src/viral-recreator/analyze-and-recreate.ts "https://instagram.com/reel/xxx" --skip-render

# Custom output directory
npx ts-node src/viral-recreator/analyze-and-recreate.ts "https://instagram.com/reel/xxx" --output ./my-output
```

## Output Structure

```
output/viral-2024-01-15T10-30-00/
├── source.mp4              # Downloaded video
├── frames/                 # Extracted frames (1fps)
│   ├── frame_0001.jpg
│   └── ...
├── audio/
│   ├── audio.mp3           # Original audio
│   └── narration.mp3       # Generated narration
├── analysis.json           # Full Gemini analysis
├── patterns.json           # Multi-video patterns (if references provided)
├── src/
│   └── ViralRecreated_source.tsx  # Generated composition
└── renders/
    └── ViralRecreated_source.mp4  # Final video
```

## Generated Composition Features

The pipeline creates a `Composition.tsx` with:

- **Scene-by-scene mapping** from reference video
- **Stickman emotions** per scene (surpreso, evil, dollar_eyes, rico, triste, normal)
- **Background transitions** (vault, wallstreet, servers, matrix)
- **Viral subtitles** (word-by-word, glassmorphism, pop-in, emojis)
- **Particle system** (money, sparkles, danger particles)
- **Custom visual elements** (charts, phones, code, rockets, etc.)
- **Narration audio** (edge-tts Portuguese)
- **Background music** (from source video)

## Customization

### Override Emotions/Backgrounds

```typescript
// In GenerationOptions
forceEmotions: {
  0: "surpreso",    // Scene 0
  1: "triste",      // Scene 1
  2: "dollar_eyes", // Scene 2
}
forceBackgrounds: {
  0: "vault",
  1: "matrix",
  2: "servers",
}
```

### Custom Narration

```bash
# Use your own script
npx ts-node analyze-and-recreate.ts --video-path ./video.mp4 --narration-script ./my-script.txt
```

Script format (plain text, one sentence per line):
```
Você está perdendo dinheiro sem esses 5 conectores!
O jeito antigo de trabalhar te custa tempo.
A solução são estes conectores de IA.
```

### Target Formats

```bash
# Instagram Reels (90s max)
--format reels

# YouTube Shorts (60s max)
--format shorts

# TikTok (60s max)
--format tiktok
```

## Architecture

```
src/viral-recreator/
├── analyze-and-recreate.ts     # Main pipeline orchestrator
├── gemini-analyzer.ts          # Gemini 1.5 Pro video analysis
├── composition-generator.ts    # Remotion Composition generator
├── package.json                # Module dependencies
├── tsconfig.json               # TypeScript config
└── README.md                   # This file
```

## Gemini Analysis Output

The analyzer extracts:

```json
{
  "duration": 30,
  "scenes": [
    {
      "index": 0,
      "startTime": 0,
      "endTime": 3,
      "description": "Hook: Shocked face showing phone with revenue",
      "visualElements": ["phone", "money", "shocked face"],
      "emotion": "surpreso",
      "backgroundType": "vault"
    }
  ],
  "transcript": [
    {
      "start": 0,
      "end": 3,
      "text": "Você está perdendo dinheiro!",
      "words": [
        {"word": "Você", "start": 0, "end": 0.3},
        {"word": "está", "start": 0.3, "end": 0.6},
        {"word": "perdendo", "start": 0.6, "end": 1.0},
        {"word": "dinheiro", "start": 1.0, "end": 1.5, "emoji": "💸"}
      ],
      "emoji": "😱",
      "sceneIndex": 0
    }
  ],
  "visualStyle": { ... },
  "hooks": [
    {"type": "verbal", "time": 0, "description": "Money loss fear", "strength": "strong"}
  ]
}
```

## Integration with Existing Project

The generated composition uses your existing components:
- `Stickman` - 6 emotions, accessories, breathing animation
- `Background` - 4 types with crossfade transitions
- `ViralSubtitles` - Word-by-word, glassmorphism, semantic colors
- `ParticleSystem` - Emotion-based particles

## Troubleshooting

### "Gemini API key not found"
```bash
$env:GEMINI_API_KEY="your-key"
# Or pass directly:
--api-key your-key
```

### "yt-dlp not found"
```bash
# Windows
scoop install yt-dlp

# Or download from https://github.com/yt-dlp/yt-dlp/releases
```

### "ffmpeg not found"
```bash
# Windows
scoop install ffmpeg

# Add to PATH if needed
```

### "edge-tts failed"
```bash
pip install edge-tts
# Or use python fallback script (generate_viral_narration.py)
```

### Video too large for Gemini
The pipeline automatically switches to frame-based analysis for videos >100MB.

### Remotion render fails
```bash
# Preview first
npx remotion studio

# Check composition for errors
npx remotion lint src/ViralRecreated_xxx.tsx
```

## Example: Recreate Hendrick Brayan's Video

```bash
# The reference video from your project
npx ts-node src/viral-recreator/analyze-and-recreate.ts \
  --video-path ./public/hendrick-brayan-reference.mp4 \
  --format reels \
  --voice pt-PT-DuarteNeural
```

## Advanced: Batch Processing

Create a script to process multiple videos:

```bash
#!/bin/bash
# batch-recreate.sh

VIDEOS=(
  "https://instagram.com/reel/ABC1"
  "https://instagram.com/reel/DEF2"
  "https://tiktok.com/@user/video/345"
)

for url in "${VIDEOS[@]}"; do
  echo "Processing: $url"
  npx ts-node src/viral-recreator/analyze-and-recreate.ts "$url" --skip-render
done
```

## License

MIT - Part of the meus-shorts project.