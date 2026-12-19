/**
 * Gemini Video Analyzer
 * Analyzes reference videos to extract structure, timing, visual style, and script
 * for viral stickman-style recreation
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import * as fs from "fs";
import * as path from "path";

// Types for analysis results
export interface VideoAnalysis {
  // Basic metadata
  duration: number;
  fps: number;
  width: number;
  height: number;

  // Structure
  scenes: Scene[];

  // Script/narration
  transcript: TranscriptSegment[];

  // Visual style
  visualStyle: VisualStyle;

  // Audio cues
  audioCues: AudioCue[];

  // Viral hooks
  hooks: Hook[];
}

export interface Scene {
  index: number;
  startTime: number;
  endTime: number;
  description: string;
  visualElements: string[];
  emotion: "surpreso" | "evil" | "dollar_eyes" | "rico" | "triste" | "normal";
  backgroundType: "vault" | "wallstreet" | "servers" | "matrix";
  cameraMovement?: string;
}

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
  words: WordTiming[];
  emoji?: string;
  sceneIndex: number;
}

export interface WordTiming {
  word: string;
  start: number;
  end: number;
  emoji?: string;
}

export interface VisualStyle {
  colorPalette: string[];
  textStyle: {
    font: string;
    size: number;
    color: string;
    outlineColor: string;
    outlineWidth: number;
    backgroundStyle: "glassmorphism" | "solid" | "gradient" | "none";
  };
  animationStyle: {
    popIn: boolean;
    bounce: boolean;
    underline: boolean;
    pulseGlow: boolean;
  };
  particleStyle: {
    enabled: boolean;
    types: string[];
    spawnRate: number;
  };
  transitions: string[];
}

export interface AudioCue {
  time: number;
  type: "music_change" | "sfx" | "voice_change" | "silence" | "beat";
  description: string;
}

export interface Hook {
  type: "visual" | "verbal" | "structural";
  time: number;
  description: string;
  strength: "weak" | "medium" | "strong";
}

/**
 * Analyze a video using Gemini 1.5 Pro (supports video input)
 */
export async function analyzeVideoWithGemini(
  videoPath: string,
  apiKey: string,
  options?: {
    extractFrames?: boolean;
    frameInterval?: number; // seconds
    maxFrames?: number;
  }
): Promise<VideoAnalysis> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-3.5-flash-lite",
    generationConfig: {
      temperature: 0.3,
      topP: 0.9,
      topK: 40,
      maxOutputTokens: 8192,
    }
  });

  // Read video file
  const videoBuffer = fs.readFileSync(videoPath);
  const videoBase64 = videoBuffer.toString("base64");
  const mimeType = getMimeType(videoPath);

  const prompt = buildAnalysisPrompt(options);

  const result = await model.generateContent([
    { text: prompt },
    {
      inlineData: {
        mimeType,
        data: videoBase64
      }
    }
  ]);

  const response = result.response;
  const text = response.text();

  return parseGeminiResponse(text);
}

/**
 * Analyze video from frames + audio (if video too large for direct upload)
 */
export async function analyzeVideoFromFrames(
  framesDir: string,
  audioPath: string | null,
  apiKey: string,
  options?: {
    frameInterval?: number;
  }
): Promise<VideoAnalysis> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-3.5-flash-lite",
    generationConfig: {
      temperature: 0.3,
      topP: 0.9,
      topK: 40,
      maxOutputTokens: 8192,
    }
  });

  // Load frames
  const frameFiles = fs.readdirSync(framesDir)
    .filter(f => f.match(/\.(jpg|jpeg|png|webp)$/i))
    .sort()
    .slice(0, 50); // Limit frames

  const frameParts = frameFiles.map(file => {
    const buffer = fs.readFileSync(path.join(framesDir, file));
    return {
      inlineData: {
        mimeType: getMimeType(file),
        data: buffer.toString("base64")
      }
    };
  });

  const prompt = buildFrameAnalysisPrompt(options);

  const parts = [{ text: prompt }, ...frameParts];

  // Add audio if available
  if (audioPath && fs.existsSync(audioPath)) {
    const audioBuffer = fs.readFileSync(audioPath);
    parts.push({
      inlineData: {
        mimeType: "audio/mpeg",
        data: audioBuffer.toString("base64")
      }
    });
  }

  const result = await model.generateContent(parts);
  const response = result.response;
  const text = response.text();

  return parseGeminiResponse(text);
}

/**
 * Build the analysis prompt for full video
 */
function buildAnalysisPrompt(options?: any): string {
  return `You are an expert viral video analyst specializing in short-form content (Reels/Shorts/TikTok).
Analyze this video IN DETAIL and output a structured JSON with the following schema.

Focus on: stickman-style animated shorts, viral hooks, retention techniques, visual storytelling.

OUTPUT FORMAT (JSON only, no markdown):
{
  "duration": number,
  "fps": number,
  "width": number,
  "height": number,
  "scenes": [
    {
      "index": number,
      "startTime": number,
      "endTime": number,
      "description": "detailed description of what happens visually",
      "visualElements": ["element1", "element2"],
      "emotion": "surpreso|evil|dollar_eyes|rico|triste|normal",
      "backgroundType": "vault|wallstreet|servers|matrix",
      "cameraMovement": "static|zoom|pan|shake|none"
    }
  ],
  "transcript": [
    {
      "start": number,
      "end": number,
      "text": "full sentence",
      "words": [
        {"word": "word", "start": number, "end": number, "emoji": "optional"}
      ],
      "emoji": "optional",
      "sceneIndex": number
    }
  ],
  "visualStyle": {
    "colorPalette": ["#hex1", "#hex2"],
    "textStyle": {
      "font": "font name",
      "size": number,
      "color": "#hex",
      "outlineColor": "#hex",
      "outlineWidth": number,
      "backgroundStyle": "glassmorphism|solid|gradient|none"
    },
    "animationStyle": {
      "popIn": boolean,
      "bounce": boolean,
      "underline": boolean,
      "pulseGlow": boolean
    },
    "particleStyle": {
      "enabled": boolean,
      "types": ["money", "sparkles", "danger", "ambient"],
      "spawnRate": number
    },
    "transitions": ["cut", "fade", "slide", "zoom"]
  },
  "audioCues": [
    {"time": number, "type": "music_change|sfx|voice_change|silence|beat", "description": "desc"}
  ],
  "hooks": [
    {"type": "visual|verbal|structural", "time": number, "description": "desc", "strength": "weak|medium|strong"}
  ]
}

ANALYSIS GUIDELINES:
1. Identify EVERY scene change (visual shift, topic change, camera angle)
2. Transcribe word-by-word with precise timestamps (estimate from visual cues)
3. Detect emotional tone per scene (maps to stickman emotions)
4. Identify background style per scene (maps to our 4 backgrounds)
5. Note viral hooks: first 3s hook, pattern interrupts, curiosity gaps, CTAs
6. Extract color palette, text styling, animation patterns
7. Note particle/effect styles (money symbols, sparkles, etc.)
8. Identify audio cues (music drops, SFX, voice changes)
9. Estimate fps, resolution from video quality
10. Note transition types between scenes

Be extremely detailed - this will be used to RECREATE the video programmatically.`;
}

/**
 * Build prompt for frame-based analysis
 */
function buildFrameAnalysisPrompt(options?: any): string {
  return `You are analyzing a video from extracted frames${options?.audioPath ? " and audio" : ""}.
The frames are sampled at ~${options?.frameInterval || 1} second intervals.

Output the SAME JSON schema as the full video analysis.
Since you have frames, infer timing from frame sequence.
If audio provided, use it for precise transcript timestamps.
Be detailed - this recreates the video in Remotion.`;
}

/**
 * Parse Gemini response into typed object
 */
function parseGeminiResponse(text: string): VideoAnalysis {
  // Clean up response (remove markdown code fences if present)
  const cleaned = text
    .replace(/```json\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    return validateAndFixAnalysis(parsed);
  } catch (e) {
    console.error("Failed to parse Gemini response:", e);
    console.error("Raw response:", text.substring(0, 500));
    throw new Error("Gemini returned invalid JSON");
  }
}

/**
 * Validate and fix common issues in analysis
 */
function validateAndFixAnalysis(data: any): VideoAnalysis {
  // Ensure required fields exist with defaults
  return {
    duration: data.duration || 30,
    fps: data.fps || 30,
    width: data.width || 1080,
    height: data.height || 1920,
    scenes: Array.isArray(data.scenes) ? data.scenes : [],
    transcript: Array.isArray(data.transcript) ? data.transcript : [],
    visualStyle: data.visualStyle || getDefaultVisualStyle(),
    audioCues: Array.isArray(data.audioCues) ? data.audioCues : [],
    hooks: Array.isArray(data.hooks) ? data.hooks : [],
  };
}

function getDefaultVisualStyle(): VideoAnalysis["visualStyle"] {
  return {
    colorPalette: ["#FFFFFF", "#FFD700", "#FFE164", "#FF6464", "#6496C8"],
    textStyle: {
      font: "Arial",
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
      types: ["money", "sparkles", "danger", "ambient"],
      spawnRate: 3,
    },
    transitions: ["cut", "fade"],
  };
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes: Record<string, string> = {
    ".mp4": "video/mp4",
    ".mov": "video/quicktime",
    ".webm": "video/webm",
    ".mkv": "video/x-matroska",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".m4a": "audio/mp4",
  };
  return mimeTypes[ext] || "application/octet-stream";
}

/**
 * Quick analysis for when you just want the script structure
 */
export async function extractScriptOnly(
  videoPath: string,
  apiKey: string
): Promise<TranscriptSegment[]> {
  const analysis = await analyzeVideoWithGemini(videoPath, apiKey);
  return analysis.transcript;
}

/**
 * Analyze multiple reference videos and find common patterns
 */
export async function analyzeMultipleReferences(
  videoPaths: string[],
  apiKey: string
): Promise<{
  commonStructure: Scene[];
  commonHooks: Hook[];
  averageTiming: { sceneDuration: number; wordDuration: number };
  recommendedStyle: VisualStyle;
}> {
  const analyses = await Promise.all(
    videoPaths.map(p => analyzeVideoWithGemini(p, apiKey))
  );

  // Find common scene structure
  const allScenes = analyses.flatMap(a => a.scenes);
  const sceneCountByIndex: Record<number, Scene[]> = {};
  allScenes.forEach(s => {
    if (!sceneCountByIndex[s.index]) sceneCountByIndex[s.index] = [];
    sceneCountByIndex[s.index].push(s);
  });

  const commonStructure = Object.entries(sceneCountByIndex)
    .map(([idx, scenes]) => {
      // Most common emotion, background, etc.
      const emotion = mostCommon(scenes.map(s => s.emotion));
      const background = mostCommon(scenes.map(s => s.backgroundType));
      const avgDuration = scenes.reduce((sum, s) => sum + (s.endTime - s.startTime), 0) / scenes.length;
      return {
        index: parseInt(idx),
        startTime: 0, // Will be calculated
        endTime: avgDuration,
        description: scenes[0].description,
        visualElements: [...new Set(scenes.flatMap(s => s.visualElements))],
        emotion,
        backgroundType: background,
      };
    })
    .sort((a, b) => a.index - b.index);

  // Calculate cumulative times
  let cumulative = 0;
  commonStructure.forEach(s => {
    s.startTime = cumulative;
    s.endTime = cumulative + (s.endTime - s.startTime);
    cumulative = s.endTime;
  });

  return {
    commonStructure,
    commonHooks: [...new Set(analyses.flatMap(a => a.hooks.map(h => h.description)))].map(d => ({
      type: "structural" as const,
      time: 0,
      description: d,
      strength: "strong" as const,
    })),
    averageTiming: {
      sceneDuration: analyses.reduce((sum, a) => sum + a.duration, 0) / analyses.length / analyses[0].scenes.length,
      wordDuration: 0.4, // typical
    },
    recommendedStyle: analyses[0].visualStyle, // Use first as base
  };
}

function mostCommon<T>(arr: T[]): T {
  const counts = new Map<T, number>();
  arr.forEach(v => counts.set(v, (counts.get(v) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
}