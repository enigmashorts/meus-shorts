/**
 * Example Usage - Viral Recreator
 *
 * This file demonstrates different ways to use the pipeline programmatically
 * Run with: npx ts-node src/viral-recreator/example-usage.ts
 */

import { analyzeVideoWithGemini, VideoAnalysis, extractScriptOnly, analyzeMultipleReferences } from "./gemini-analyzer.js";
import { writeComposition, GenerationOptions, generateViralFormat } from "./composition-generator.js";
import * as fs from "fs";

// ============================================
// CONFIGURATION
// ============================================

const API_KEY = process.env.GEMINI_API_KEY;
const VIDEO_PATH = "./public/reference-video.mp4";
const REFERENCE_VIDEOS = [
  "./public/ref1.mp4",
  "./public/ref2.mp4",
  "./public/ref3.mp4",
].filter(f => fs.existsSync(f));

// ============================================
// EXAMPLE 1: Analyze a local video file
// ============================================

async function runExample1() {
  if (!API_KEY) {
    console.log("❌ Set GEMINI_API_KEY to run Example 1");
    return;
  }

  if (!fs.existsSync(VIDEO_PATH)) {
    console.log(`❌ Video not found: ${VIDEO_PATH}`);
    return;
  }

  console.log("📹 Example 1: Analyzing video with Gemini...");
  const analysis = await analyzeVideoWithGemini(VIDEO_PATH, API_KEY);

  console.log("✅ Analysis complete!");
  console.log(`   Duration: ${analysis.duration}s`);
  console.log(`   Scenes: ${analysis.scenes.length}`);
  console.log(`   Transcript segments: ${analysis.transcript.length}`);

  fs.writeFileSync("analysis-example.json", JSON.stringify(analysis, null, 2));
  console.log("   Saved to analysis-example.json");
}

// ============================================
// EXAMPLE 2: Generate composition from analysis
// ============================================

async function runExample2() {
  let analysis: VideoAnalysis;

  if (fs.existsSync("analysis-example.json")) {
    analysis = JSON.parse(fs.readFileSync("analysis-example.json", "utf-8"));
    console.log("📄 Loaded analysis from analysis-example.json");
  } else {
    // Create mock analysis
    analysis = {
      duration: 30,
      fps: 30,
      width: 1080,
      height: 1920,
      scenes: [
        {
          index: 0,
          startTime: 0,
          endTime: 3,
          description: "Hook: Shocked stickman seeing revenue",
          visualElements: ["phone", "money", "shocked face"],
          emotion: "surpreso",
          backgroundType: "vault",
        },
        {
          index: 1,
          startTime: 3,
          endTime: 10,
          description: "Problem: Working hard but not smart",
          visualElements: ["calendar", "sweat", "clock"],
          emotion: "triste",
          backgroundType: "matrix",
        },
        {
          index: 2,
          startTime: 10,
          endTime: 20,
          description: "Solution: 5 AI connectors",
          visualElements: ["connectors", "logos", "arrows", "magic"],
          emotion: "dollar_eyes",
          backgroundType: "servers",
        },
        {
          index: 3,
          startTime: 20,
          endTime: 30,
          description: "CTA: Link in bio to start free",
          visualElements: ["arrow up", "phone", "link", "free"],
          emotion: "rico",
          backgroundType: "vault",
        },
      ],
      transcript: [
        {
          start: 0,
          end: 3,
          text: "Você está perdendo dinheiro sem saber!",
          words: [
            { word: "Você", start: 0, end: 0.3 },
            { word: "está", start: 0.3, end: 0.6 },
            { word: "perdendo", start: 0.6, end: 1.0 },
            { word: "dinheiro", start: 1.0, end: 1.5, emoji: "💸" },
            { word: "sem", start: 1.5, end: 1.8 },
            { word: "saber", start: 1.8, end: 3.0 },
          ],
          emoji: "😱",
          sceneIndex: 0,
        },
        {
          start: 3,
          end: 10,
          text: "Trabalha muito mas ganha pouco? O problema não é esforço.",
          words: [
            { word: "Trabalha", start: 3, end: 3.5 },
            { word: "muito", start: 3.5, end: 3.9 },
            { word: "mas", start: 3.9, end: 4.2 },
            { word: "ganha", start: 4.2, end: 4.6 },
            { word: "pouco", start: 4.6, end: 5.0, emoji: "😢" },
            { word: "O", start: 5.0, end: 5.2 },
            { word: "problema", start: 5.2, end: 5.7 },
            { word: "não", start: 5.7, end: 6.0 },
            { word: "é", start: 6.0, end: 6.2 },
            { word: "esforço", start: 6.2, end: 10.0 },
          ],
          emoji: "🤔",
          sceneIndex: 1,
        },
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
        transitions: ["cut", "zoom"],
      },
      audioCues: [],
      hooks: [
        { type: "verbal", time: 0, description: "Money loss fear", strength: "strong" },
        { type: "visual", time: 0.5, description: "Shocked expression", strength: "strong" },
      ],
    };
    console.log("📝 Using mock analysis");
  }

  const options: GenerationOptions = {
    outputPath: "./src/ViralRecreatedExample.tsx",
    compositionName: "ViralRecreatedExample",
    narrationPath: "./public/narration-example.mp3",
    audioPath: "./public/music-example.mp3",
    ...generateViralFormat(analysis, "reels"),
  };

  await writeComposition(analysis, options);
  console.log("✅ Composition generated at ./src/ViralRecreatedExample.tsx");
}

// ============================================
// EXAMPLE 3: Custom emotion/background mapping
// ============================================

async function runExample3() {
  if (!fs.existsSync("analysis-example.json")) {
    console.log("❌ Run Example 1 or 2 first to create analysis-example.json");
    return;
  }

  const analysis: VideoAnalysis = JSON.parse(fs.readFileSync("analysis-example.json", "utf-8"));

  const options: GenerationOptions = {
    outputPath: "./src/ViralRecreatedCustom.tsx",
    compositionName: "ViralRecreatedCustom",
    forceEmotions: {
      0: "surpreso",
      1: "evil",
      2: "dollar_eyes",
      3: "rico",
    },
    forceBackgrounds: {
      0: "vault",
      1: "matrix",
      2: "servers",
      3: "wallstreet",
    },
    scenePadding: 0.5,
    minSceneDuration: 2,
    maxSceneDuration: 12,
  };

  await writeComposition(analysis, options);
  console.log("✅ Custom composition generated at ./src/ViralRecreatedCustom.tsx");
}

// ============================================
// EXAMPLE 4: Batch process multiple references
// ============================================

async function runExample4() {
  if (!API_KEY) {
    console.log("❌ Set GEMINI_API_KEY to run Example 4");
    return;
  }

  if (REFERENCE_VIDEOS.length === 0) {
    console.log("❌ No reference videos found in ./public/");
    return;
  }

  console.log(`📊 Example 4: Analyzing ${REFERENCE_VIDEOS.length} reference videos...`);
  const patterns = await analyzeMultipleReferences(REFERENCE_VIDEOS, API_KEY);

  console.log("✅ Common structure found:");
  patterns.commonStructure.forEach(s => {
    console.log(`   Scene ${s.index}: ${s.emotion} / ${s.backgroundType} (${(s.endTime-s.startTime).toFixed(1)}s)`);
  });

  fs.writeFileSync("viral-patterns.json", JSON.stringify(patterns, null, 2));
  console.log("   Patterns saved to viral-patterns.json");
}

// ============================================
// EXAMPLE 5: Extract just the script (no video analysis)
// ============================================

async function runExample5() {
  if (!API_KEY) {
    console.log("❌ Set GEMINI_API_KEY to run Example 5");
    return;
  }

  if (!fs.existsSync(VIDEO_PATH)) {
    console.log(`❌ Video not found: ${VIDEO_PATH}`);
    return;
  }

  console.log("📝 Example 5: Extracting transcript only...");
  const transcript = await extractScriptOnly(VIDEO_PATH, API_KEY);

  console.log("✅ Extracted transcript:");
  transcript.forEach((t: { start: number; end: number; text: string; emoji?: string }) => {
    console.log(`   [${t.start.toFixed(1)}-${t.end.toFixed(1)}s] ${t.text}`);
    if (t.emoji) console.log(`     🎭 ${t.emoji}`);
  });

  const scriptText = transcript.map(t => t.text).join("\n");
  fs.writeFileSync("extracted-script.txt", scriptText);
  console.log("   Script saved to extracted-script.txt");
}

// ============================================
// MAIN - Run all examples
// ============================================

async function main() {
  console.log("🎬 Viral Recreator - Example Usage");
  console.log("===================================\n");

  const args = process.argv.slice(2);
  const exampleNum = args[0] ? parseInt(args[0]) : 0;

  if (exampleNum === 1 || exampleNum === 0) {
    await runExample1();
    console.log("");
  }

  if (exampleNum === 2 || exampleNum === 0) {
    await runExample2();
    console.log("");
  }

  if (exampleNum === 3 || exampleNum === 0) {
    await runExample3();
    console.log("");
  }

  if (exampleNum === 4 || exampleNum === 0) {
    await runExample4();
    console.log("");
  }

  if (exampleNum === 5 || exampleNum === 0) {
    await runExample5();
    console.log("");
  }

  if (exampleNum === 0) {
    console.log("💡 Run specific example: npx ts-node example-usage.ts <1-5>");
  }

  console.log("✨ Done!");
}

main().catch(console.error);