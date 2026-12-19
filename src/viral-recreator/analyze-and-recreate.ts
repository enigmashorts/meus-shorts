#!/usr/bin/env node
/**
 * Viral Recreator - Main Pipeline
 *
 * Download → Analyze → Generate → Render
 *
 * Usage:
 *   npx ts-node analyze-and-recreate.ts <video-url> [options]
 *
 * Options:
 *   --api-key <key>         Gemini API key (or set GEMINI_API_KEY env)
 *   --output <dir>          Output directory (default: ./output/<timestamp>)
 *   --format <reels|shorts|tiktok>  Target format (default: reels)
 *   --skip-download         Use existing video file (--video-path)
 *   --video-path <path>     Local video file to analyze
 *   --skip-render           Only generate composition, don't render
 *   --reference-videos <paths>  Additional reference videos for pattern analysis
 *   --narration-script <path>   Custom narration script (otherwise uses extracted transcript)
 *   --voice <voice>         edge-tts voice (default: pt-PT-DuarteNeural)
 *   --dry-run               Show what would be done without executing
 */

import * as fs from "fs";
import * as path from "path";
import { spawnSync } from "child_process";
import { analyzeVideoWithGemini, analyzeVideoFromFrames, VideoAnalysis } from "./gemini-analyzer.js";
import { writeComposition, GenerationOptions, generateViralFormat } from "./composition-generator.js";

interface CLIOptions {
  url?: string;
  apiKey?: string;
  outputDir?: string;
  format: "reels" | "shorts" | "tiktok";
  skipDownload: boolean;
  videoPath?: string;
  skipRender: boolean;
  referenceVideos: string[];
  narrationScript?: string;
  voice: string;
  dryRun: boolean;
}

const DEFAULT_VOICE = "pt-PT-DuarteNeural";

/**
 * Main pipeline function
 */
async function main() {
  const options = parseArgs();

  console.log("🎬 VIRAL RECREATOR PIPELINE");
  console.log("=".repeat(50));

  if (options.dryRun) {
    console.log("🔍 DRY RUN MODE - No actions will be executed\n");
  }

  // Validate API key
  const apiKey = options.apiKey || process.env.GEMINI_API_KEY;
  if (!apiKey && !options.dryRun) {
    console.error("❌ Gemini API key required. Set GEMINI_API_KEY env var or use --api-key");
    process.exit(1);
  }

  // Setup output directory
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const outputDir = options.outputDir || path.join(process.cwd(), "output", `viral-${timestamp}`);

  if (!options.dryRun) {
    fs.mkdirSync(outputDir, { recursive: true });
    fs.mkdirSync(path.join(outputDir, "frames"), { recursive: true });
    fs.mkdirSync(path.join(outputDir, "audio"), { recursive: true });
  }

  console.log(`📁 Output directory: ${outputDir}\n`);

  // Step 1: Download video (or use local)
  let videoPath = options.videoPath;
  if (!videoPath && !options.skipDownload && options.url) {
    videoPath = await downloadVideo(options.url, outputDir, options.dryRun);
  } else if (options.skipDownload && options.videoPath) {
    videoPath = options.videoPath;
    console.log(`📹 Using local video: ${videoPath}`);
  } else if (!options.url && !options.videoPath) {
    console.error("❌ Provide --url or --video-path");
    process.exit(1);
  }

  if (!videoPath) {
    console.error("❌ No video source available");
    process.exit(1);
  }

  // Step 2: Extract frames and audio
  const { framesDir, audioPath } = await extractFramesAndAudio(videoPath, outputDir, options.dryRun);

  // Step 3: Analyze with Gemini
  console.log("\n🧠 STEP 3: Analyzing with Gemini 1.5 Pro...");
  let analysis: VideoAnalysis;

  if (!options.dryRun) {
    try {
      // Try direct video analysis first (if video is small enough)
      const stats = fs.statSync(videoPath);
      const sizeMB = stats.size / (1024 * 1024);

      if (sizeMB < 100) { // Gemini can handle up to ~100MB
        analysis = await analyzeVideoWithGemini(videoPath, apiKey!, {
          frameInterval: 1,
          maxFrames: 50,
        });
      } else {
        // Use frame-based analysis for large videos
        analysis = await analyzeVideoFromFrames(framesDir, audioPath, apiKey!, {
          frameInterval: 1,
        });
      }

      // Save analysis for reference
      fs.writeFileSync(
        path.join(outputDir, "analysis.json"),
        JSON.stringify(analysis, null, 2)
      );
      console.log("✅ Analysis complete");
      console.log(`   Duration: ${analysis.duration.toFixed(1)}s`);
      console.log(`   Scenes: ${analysis.scenes.length}`);
      console.log(`   Transcript segments: ${analysis.transcript.length}`);
      console.log(`   Hooks found: ${analysis.hooks.length}`);

    } catch (error) {
      console.error("❌ Gemini analysis failed:", error);
      process.exit(1);
    }
  } else {
    // Mock analysis for dry run
    analysis = getMockAnalysis();
    console.log("✅ [DRY RUN] Mock analysis generated");
  }

  // Step 4: Analyze reference videos (if provided)
  if (options.referenceVideos.length > 0 && !options.dryRun) {
    console.log("\n📊 STEP 4: Analyzing reference videos for patterns...");
    const { analyzeMultipleReferences } = await import("./gemini-analyzer");
    const patterns = await analyzeMultipleReferences(
      [videoPath, ...options.referenceVideos],
      apiKey!
    );
    fs.writeFileSync(
      path.join(outputDir, "patterns.json"),
      JSON.stringify(patterns, null, 2)
    );
    console.log("✅ Pattern analysis complete");
  }

  // Step 5: Generate narration (if needed)
  let narrationPath: string | undefined;
  if (options.narrationScript) {
    narrationPath = options.narrationScript;
  } else if (!options.dryRun) {
    console.log("\n🎙️  STEP 5: Generating narration with edge-tts...");
    narrationPath = await generateNarration(
      analysis.transcript,
      path.join(outputDir, "audio", "narration.mp3"),
      options.voice,
      options.dryRun
    );
  }

  // Step 6: Generate Composition.tsx
  console.log("\n⚛️  STEP 6: Generating Remotion Composition...");

  const compositionName = `ViralRecreated_${path.basename(videoPath, path.extname(videoPath))}`;
  const compositionPath = path.join(outputDir, "src", `${compositionName}.tsx`);

  const genOptions: GenerationOptions = {
    outputPath: compositionPath,
    compositionName,
    audioPath: audioPath ? path.relative(path.dirname(compositionPath), audioPath) : undefined,
    narrationPath: narrationPath ? path.relative(path.dirname(compositionPath), narrationPath) : undefined,
    ...generateViralFormat(analysis, options.format),
  };

  if (!options.dryRun) {
    await writeComposition(analysis, genOptions);
    console.log(`✅ Composition written to: ${compositionPath}`);
  } else {
    console.log(`✅ [DRY RUN] Would generate: ${compositionPath}`);
  }

  // Step 7: Copy to project src/ for Remotion
  const projectCompositionPath = path.join(process.cwd(), "src", `${compositionName}.tsx`);
  if (!options.dryRun) {
    fs.copyFileSync(compositionPath, projectCompositionPath);
    console.log(`✅ Copied to project: ${projectCompositionPath}`);

    // Update Root.tsx to include new composition
    updateRootTsx(compositionName);
  }

  // Step 8: Render with Remotion
  if (!options.skipRender && !options.dryRun) {
    console.log("\n🎬 STEP 8: Rendering with Remotion...");
    await renderWithRemotion(compositionName, outputDir, options.format);
  } else if (options.dryRun) {
    console.log("\n🎬 [DRY RUN] Would render with: npx remotion render ...");
  }

  console.log("\n" + "=".repeat(50));
  console.log("✅ PIPELINE COMPLETE!");
  console.log(`📁 Output: ${outputDir}`);
  console.log(`⚛️  Composition: ${compositionName}.tsx`);
  if (!options.skipRender) {
    console.log(`🎬 Video: ${path.join(outputDir, "renders", `${compositionName}.mp4`)}`);
  }
  console.log("\n💡 Next steps:");
  console.log(`   1. Preview: npx remotion studio`);
  console.log(`   2. Edit composition in src/${compositionName}.tsx`);
  console.log(`   3. Re-render: npx remotion render ${compositionName} output.mp4`);
}

/**
 * Download video using yt-dlp
 */
async function downloadVideo(url: string, outputDir: string, dryRun: boolean): Promise<string> {
  console.log("\n📥 STEP 1: Downloading video...");
  console.log(`   URL: ${url}`);

  const outputPath = path.join(outputDir, "source.%(ext)s");

  if (dryRun) {
    console.log(`   [DRY RUN] Would run: yt-dlp -o "${outputPath}" "${url}"`);
    return path.join(outputDir, "source.mp4");
  }

  const result = spawnSync("yt-dlp", [
    "-o", outputPath,
    "-f", "bestvideo+bestaudio/best",
    "--merge-output-format", "mp4",
    url
  ], { encoding: "utf-8", stdio: "inherit" });

  if (result.status !== 0) {
    throw new Error(`yt-dlp failed with code ${result.status}`);
  }

  // Find downloaded file
  const files = fs.readdirSync(outputDir).filter(f => f.startsWith("source."));
  if (files.length === 0) {
    throw new Error("Download succeeded but file not found");
  }

  const videoPath = path.join(outputDir, files[0]);
  console.log(`✅ Downloaded: ${videoPath}`);
  return videoPath;
}

/**
 * Extract frames and audio using ffmpeg
 */
async function extractFramesAndAudio(
  videoPath: string,
  outputDir: string,
  dryRun: boolean
): Promise<{ framesDir: string; audioPath: string }> {
  console.log("\n🎞️  STEP 2: Extracting frames and audio...");

  const framesDir = path.join(outputDir, "frames");
  const audioPath = path.join(outputDir, "audio", "audio.mp3");

  if (dryRun) {
    console.log(`   [DRY RUN] Would extract frames to: ${framesDir}`);
    console.log(`   [DRY RUN] Would extract audio to: ${audioPath}`);
    return { framesDir, audioPath };
  }

  // Extract frames (1 fps)
  spawnSync("ffmpeg", [
    "-i", videoPath,
    "-vf", "fps=1",
    "-q:v", "2",
    path.join(framesDir, "frame_%04d.jpg")
  ], { stdio: "inherit" });

  // Extract audio
  spawnSync("ffmpeg", [
    "-i", videoPath,
    "-vn",
    "-acodec", "libmp3lame",
    "-q:a", "2",
    audioPath
  ], { stdio: "inherit" });

  const frameCount = fs.readdirSync(framesDir).filter(f => f.endsWith(".jpg")).length;
  console.log(`✅ Extracted ${frameCount} frames and audio`);

  return { framesDir, audioPath };
}

/**
 * Generate narration using edge-tts
 */
async function generateNarration(
  transcript: VideoAnalysis["transcript"],
  outputPath: string,
  voice: string,
  dryRun: boolean
): Promise<string> {
  // Build full text from transcript
  const fullText = transcript.map(t => t.text).join(" ");

  if (dryRun) {
    console.log(`   [DRY RUN] Would generate narration: "${fullText.substring(0, 100)}..."`);
    return outputPath;
  }

  // Write text to temp file
  const textPath = outputPath.replace(".mp3", ".txt");
  fs.writeFileSync(textPath, fullText);

  // Use edge-tts
  const result = spawnSync("edge-tts", [
    "--voice", voice,
    "--file", textPath,
    "--write-media", outputPath,
    "--rate", "+10%",
    "--volume", "+10%"
  ], { encoding: "utf-8", stdio: "inherit" });

  if (result.status !== 0) {
    console.warn("⚠️  edge-tts failed, trying python script...");
    // Fallback to python script
    const pyResult = spawnSync("python", [
      path.join(process.cwd(), "generate_viral_narration.py"),
      "--text", fullText,
      "--output", outputPath,
      "--voice", voice
    ], { encoding: "utf-8", stdio: "inherit" });

    if (pyResult.status !== 0) {
      throw new Error("Both edge-tts and python narration failed");
    }
  }

  console.log(`✅ Narration generated: ${outputPath}`);
  return outputPath;
}

/**
 * Render video with Remotion
 */
async function renderWithRemotion(
  compositionName: string,
  outputDir: string,
  format: "reels" | "shorts" | "tiktok"
): Promise<void> {
  const rendersDir = path.join(outputDir, "renders");
  fs.mkdirSync(rendersDir, { recursive: true });

  const outputPath = path.join(rendersDir, `${compositionName}.mp4`);

  const specs = {
    reels: { width: 1080, height: 1920, fps: 30 },
    shorts: { width: 1080, height: 1920, fps: 30 },
    tiktok: { width: 1080, height: 1920, fps: 30 },
  };

  const spec = specs[format];

  const result = spawnSync("npx", [
    "remotion", "render",
    compositionName,
    outputPath,
    `--width=${spec.width}`,
    `--height=${spec.height}`,
    `--fps=${spec.fps}`,
    "--concurrency=4",
    "--log-level=info"
  ], {
    cwd: process.cwd(),
    encoding: "utf-8",
    stdio: "inherit",
    timeout: 300000, // 5 min timeout
  });

  if (result.status !== 0) {
    throw new Error(`Remotion render failed with code ${result.status}`);
  }

  console.log(`✅ Render complete: ${outputPath}`);
}

/**
 * Update Root.tsx to register new composition
 */
function updateRootTsx(compositionName: string): void {
  const rootPath = path.join(process.cwd(), "src", "Root.tsx");

  if (!fs.existsSync(rootPath)) {
    console.warn("⚠️  Root.tsx not found, skipping registration");
    return;
  }

  let content = fs.readFileSync(rootPath, "utf-8");

  // Add import if not present
  const importLine = `import { ${compositionName} } from "./${compositionName}";`;
  if (!content.includes(importLine)) {
    // Find last import line
    const importMatch = content.match(/(import .+ from ".\/.+";\n)+/);
    if (importMatch) {
      const lastImportEnd = importMatch.index! + importMatch[0].length;
      content = content.slice(0, lastImportEnd) + importLine + "\n" + content.slice(lastImportEnd);
    }
  }

  // Add to composition export (simplified - assumes single export pattern)
  // This is a basic update; in practice you'd want more sophisticated parsing
  fs.writeFileSync(rootPath, content);
  console.log(`✅ Updated Root.tsx with ${compositionName}`);
}

/**
 * Parse command line arguments
 */
function parseArgs(): CLIOptions {
  const args = process.argv.slice(2);
  const options: CLIOptions = {
    format: "reels",
    skipDownload: false,
    skipRender: false,
    referenceVideos: [],
    voice: DEFAULT_VOICE,
    dryRun: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    switch (arg) {
      case "--api-key":
        options.apiKey = args[++i];
        break;
      case "--output":
        options.outputDir = args[++i];
        break;
      case "--format":
        options.format = args[++i] as any;
        break;
      case "--skip-download":
        options.skipDownload = true;
        break;
      case "--video-path":
        options.videoPath = args[++i];
        break;
      case "--skip-render":
        options.skipRender = true;
        break;
      case "--reference-videos":
        while (i + 1 < args.length && !args[i + 1].startsWith("--")) {
          options.referenceVideos.push(args[++i]);
        }
        break;
      case "--narration-script":
        options.narrationScript = args[++i];
        break;
      case "--voice":
        options.voice = args[++i];
        break;
      case "--dry-run":
        options.dryRun = true;
        break;
      case "--help":
      case "-h":
        printHelp();
        process.exit(0);
      default:
        if (!arg.startsWith("--") && !options.url) {
          options.url = arg;
        }
    }
  }

  return options;
}

function printHelp(): void {
  console.log(`
Viral Recreator - Analyze & Recreate Viral Videos

Usage:
  npx ts-node analyze-and-recreate.ts <video-url> [options]

Options:
  --api-key <key>           Gemini API key (or GEMINI_API_KEY env)
  --output <dir>            Output directory
  --format <reels|shorts|tiktok>  Target format (default: reels)
  --skip-download           Use local video (requires --video-path)
  --video-path <path>       Local video file
  --skip-render             Only generate composition
  --reference-videos <paths>  Additional videos for pattern analysis
  --narration-script <path> Custom narration text file
  --voice <voice>           edge-tts voice (default: pt-PT-DuarteNeural)
  --dry-run                 Show what would be done
  --help                    Show this help

Examples:
  # Full pipeline from URL
  npx ts-node analyze-and-recreate.ts "https://instagram.com/reel/xxx"

  # Use local video, skip render
  npx ts-node analyze-and-recreate.ts --video-path ./video.mp4 --skip-render

  # Analyze multiple references
  npx ts-node analyze-and-recreate.ts --video-path ./main.mp4 --reference-videos ./ref1.mp4 ./ref2.mp4

  # Dry run to see what would happen
  npx ts-node analyze-and-recreate.ts "https://tiktok.com/@xxx/video/xxx" --dry-run
`);
}

/**
 * Mock analysis for dry run
 */
function getMockAnalysis(): VideoAnalysis {
  return {
    duration: 30,
    fps: 30,
    width: 1080,
    height: 1920,
    scenes: [
      {
        index: 0,
        startTime: 0,
        endTime: 3,
        description: "Hook: Stickman looks shocked at phone showing revenue",
        visualElements: ["phone", "money", "shocked face"],
        emotion: "surpreso",
        backgroundType: "vault",
      },
      {
        index: 1,
        startTime: 3,
        endTime: 8,
        description: "Problem: Old way of working vs new AI way",
        visualElements: ["calendar", "clock", "stress"],
        emotion: "triste",
        backgroundType: "matrix",
      },
      {
        index: 2,
        startTime: 8,
        endTime: 15,
        description: "Solution: 5 connectors that change everything",
        visualElements: ["connectors", "logos", "arrows"],
        emotion: "normal",
        backgroundType: "servers",
      },
      {
        index: 3,
        startTime: 15,
        endTime: 22,
        description: "Demo: Each connector in action",
        visualElements: ["code", "dashboard", "results"],
        emotion: "dollar_eyes",
        backgroundType: "wallstreet",
      },
      {
        index: 4,
        startTime: 22,
        endTime: 30,
        description: "CTA: Link in bio, start free today",
        visualElements: ["arrow up", "link", "phone"],
        emotion: "rico",
        backgroundType: "vault",
      },
    ],
    transcript: [
      {
        start: 0,
        end: 3,
        text: "Você está perdendo dinheiro sem esses 5 conectores!",
        words: [
          { word: "Você", start: 0, end: 0.3 },
          { word: "está", start: 0.3, end: 0.6 },
          { word: "perdendo", start: 0.6, end: 1.0 },
          { word: "dinheiro", start: 1.0, end: 1.5, emoji: "💸" },
          { word: "sem", start: 1.5, end: 1.8 },
          { word: "esses", start: 1.8, end: 2.1 },
          { word: "5", start: 2.1, end: 2.3 },
          { word: "conectores", start: 2.3, end: 3.0 },
        ],
        emoji: "😱",
        sceneIndex: 0,
      },
      // ... more segments
    ],
    visualStyle: {
      colorPalette: ["#FFFFFF", "#FFD700", "#FF6464", "#00D4FF", "#00FF88"],
      textStyle: {
        font: "Montserrat",
        size: 72,
        color: "#FFFFFF",
        outlineColor: "#000000",
        outlineWidth: 4,
        backgroundStyle: "glassmorphism",
      },
      animationStyle: {
        popIn: true,
        bounce: true,
        underline: true,
        pulseGlow: true,
      },
      particleStyle: {
        enabled: true,
        types: ["money", "sparkles", "danger"],
        spawnRate: 5,
      },
      transitions: ["cut", "zoom", "slide"],
    },
    audioCues: [
      { time: 0, type: "beat", description: "Hook beat drop" },
      { time: 3, type: "music_change", description: "Tension music" },
      { time: 8, type: "music_change", description: "Upbeat reveal music" },
      { time: 22, type: "sfx", description: "Success chime" },
    ],
    hooks: [
      { type: "verbal", time: 0, description: "Money loss fear hook", strength: "strong" },
      { type: "visual", time: 0.5, description: "Shocked face + phone", strength: "strong" },
      { type: "structural", time: 8, description: "Pattern interrupt - solution reveal", strength: "medium" },
    ],
  };
}

// Run main
main().catch(console.error);