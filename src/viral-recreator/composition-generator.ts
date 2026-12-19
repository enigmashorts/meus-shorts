/**
 * Composition Generator
 * Takes Gemini video analysis and generates a Remotion Composition.tsx file
 * in the viral stickman style
 */

import { VideoAnalysis, Scene, TranscriptSegment, VisualStyle } from "./gemini-analyzer.js";

export interface GenerationOptions {
  outputPath: string;
  compositionName: string;
  audioPath?: string;
  narrationPath?: string;
  fontPath?: string;
  // Style overrides
  forceEmotions?: Record<number, Scene["emotion"]>;
  forceBackgrounds?: Record<number, Scene["backgroundType"]>;
  // Timing adjustments
  scenePadding?: number; // seconds between scenes
  minSceneDuration?: number;
  maxSceneDuration?: number;
}

/**
 * Generate a complete Remotion Composition.tsx from video analysis
 */
export function generateComposition(
  analysis: VideoAnalysis,
  options: GenerationOptions
): string {
  const {
    compositionName,
    audioPath,
    narrationPath,
    forceEmotions = {},
    forceBackgrounds = {},
    scenePadding = 0.3,
    minSceneDuration = 1.5,
    maxSceneDuration = 15,
  } = options;

  // Process scenes with timing adjustments
  const processedScenes = processScenes(analysis.scenes, {
    scenePadding,
    minSceneDuration,
    maxSceneDuration,
    forceEmotions,
    forceBackgrounds,
  });

  // Build transcript with word-level timing
  const transcript = buildTranscript(analysis.transcript, processedScenes);

  // Generate the composition file
  const compositionCode = `
import React from "react";
import { Sequence, Audio, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { Stickman } from "../Stickman";
import { Background } from "../Background";
import { ViralSubtitles } from "../ViralSubtitles";
import { ParticleSystem } from "../ParticleSystem";

/**
 * ${compositionName}
 * Auto-generated from viral video analysis
 * Duration: ${analysis.duration.toFixed(1)}s | ${processedScenes.length} scenes
 *
 * Reference video structure mapped to stickman viral format
 */

// ============================================
// SCENE DEFINITIONS
// ============================================

${generateSceneComponents(processedScenes, transcript, analysis.visualStyle)}

// ============================================
// MAIN COMPOSITION
// ============================================

interface ${compositionName}Props {
  /** Start from a specific scene (for testing) */
  startScene?: number;
}

export const ${compositionName}: React.FC<${compositionName}Props> = ({ startScene = 0 }) => {
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const frame = useCurrentFrame();

  // Calculate total duration from scenes
  const totalDuration = ${processedScenes[processedScenes.length - 1]?.endTime || analysis.duration};
  const totalFrames = Math.ceil(totalDuration * fps);

${narrationPath ? `  // Narration audio
  <Audio
    src="${narrationPath.replace(/\\/g, "/")}"
    startFrom={0}
    endAt={totalFrames}
  />` : ""}

${audioPath ? `  // Background music/audio
  <Audio
    src="${audioPath.replace(/\\/g, "/")}"
    startFrom={0}
    endAt={totalFrames}
    volume={0.15}
  />` : ""}

  // Render scenes in sequence
  ${generateSceneSequence(processedScenes, "Scene")}

  // Particle system (persists across scenes)
  <ParticleSystem
    startFrame={0}
    endFrame={totalFrames}
    emotion={getCurrentEmotion(frame, fps)}
    intensity="high"
    width={width}
    height={height}
  />

  // Viral subtitles (word-by-word)
  <ViralSubtitles
    words={getAllWords()}
    fps={fps}
    width={width}
    height={height}
    style="${analysis.visualStyle.textStyle.backgroundStyle}"
  />
};

${generateHelperFunctions(processedScenes, transcript, analysis.visualStyle)}

export default ${compositionName};
`;

  return compositionCode;
}

/**
 * Process scenes: adjust timing, apply overrides
 */
function processScenes(
  scenes: Scene[],
  options: {
    scenePadding: number;
    minSceneDuration: number;
    maxSceneDuration: number;
    forceEmotions: Record<number, Scene["emotion"]>;
    forceBackgrounds: Record<number, Scene["backgroundType"]>;
  }
): Scene[] {
  let currentTime = 0;

  return scenes.map((scene, index) => {
    const duration = Math.max(
      options.minSceneDuration,
      Math.min(options.maxSceneDuration, scene.endTime - scene.startTime)
    );

    const processed: Scene = {
      ...scene,
      index,
      startTime: currentTime,
      endTime: currentTime + duration,
      emotion: options.forceEmotions[index] || scene.emotion,
      backgroundType: options.forceBackgrounds[index] || scene.backgroundType,
    };

    currentTime = processed.endTime + options.scenePadding;
    return processed;
  });
}

/**
 * Build transcript with word-level timing aligned to scenes
 */
function buildTranscript(
  transcript: TranscriptSegment[],
  scenes: Scene[]
): TranscriptSegment[] {
  return transcript.map((segment, i) => {
    const scene = scenes[segment.sceneIndex] || scenes[0];
    return {
      ...segment,
      start: scene.startTime + (segment.start - (scenes[segment.sceneIndex]?.startTime || 0)),
      end: scene.startTime + (segment.end - (scenes[segment.sceneIndex]?.startTime || 0)),
      sceneIndex: segment.sceneIndex,
    };
  });
}

/**
 * Generate individual scene components
 */
function generateSceneComponents(
  scenes: Scene[],
  transcript: TranscriptSegment[],
  visualStyle: VisualStyle
): string {
  return scenes.map((scene, index) => {
    const sceneTranscript = transcript.filter(t => t.sceneIndex === index);
    // const words = sceneTranscript.flatMap(t => t.words); // used in helper functions
    sceneTranscript.flatMap(t => t.words); // ensure words are processed

    return `
// ============================================
// Scene ${index + 1}: ${scene.description.substring(0, 60)}...
// Time: ${scene.startTime.toFixed(1)}s - ${scene.endTime.toFixed(1)}s (${(scene.endTime - scene.startTime).toFixed(1)}s)
// Emotion: ${scene.emotion} | Background: ${scene.backgroundType}
// ============================================

const Scene${index + 1}: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame() - startFrame;
  const sceneDuration = ${(scene.endTime - scene.startTime).toFixed(3)};
  const sceneFrames = Math.ceil(sceneDuration * fps);
  const progress = frame / sceneFrames;

  // Clamp progress
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Background */}
      <Background
        type="${scene.backgroundType}"
        progress={clampedProgress}
        width={width}
        height={height}
      />

      {/* Stickman */}
      <Stickman
        emotion="${scene.emotion}"
        frame={frame}
        fps={fps}
        width={width}
        height={height}
        scale={1}
        showAccessories={${scene.emotion === "rico" || scene.emotion === "dollar_eyes"}}
      />

      {/* Scene-specific visual elements */}
      ${generateSceneVisuals(scene, visualStyle)}
    </>
  );
};
`;
  }).join("\n");
}

/**
 * Generate scene-specific visual elements (money, charts, etc.)
 */
function generateSceneVisuals(scene: Scene, visualStyle: VisualStyle): string {
  const elements = scene.visualElements.map(el => el.toLowerCase());

  const hasMoney = elements.some(e => e.includes("money") || e.includes("dollar") || e.includes("cash") || e.includes("rich"));
  const hasChart = elements.some(e => e.includes("chart") || e.includes("graph") || e.includes("growth"));
  const hasPhone = elements.some(e => e.includes("phone") || e.includes("mobile") || e.includes("app"));
  const hasCode = elements.some(e => e.includes("code") || e.includes("program") || e.includes("dev"));
  const hasServer = elements.some(e => e.includes("server") || e.includes("cloud") || e.includes("api"));
  const hasBrain = elements.some(e => e.includes("brain") || e.includes("idea") || e.includes("think"));
  const hasFire = elements.some(e => e.includes("fire") || e.includes("burn") || e.includes("hot"));
  const hasRocket = elements.some(e => e.includes("rocket") || e.includes("launch") || e.includes("moon"));

  let visuals = "";

  if (hasMoney) {
    visuals += `
      {/* Money visualization */}
      <MoneyVisualization
        progress={clampedProgress}
        width={width}
        height={height}
        intensity="${scene.emotion === "rico" ? "high" : "medium"}"
      />`;
  }

  if (hasChart) {
    visuals += `
      {/* Growth chart */}
      <GrowthChart
        progress={clampedProgress}
        width={width}
        height={height}
      />`;
  }

  if (hasPhone) {
    visuals += `
      {/* Phone mockup */}
      <PhoneMockup
        progress={clampedProgress}
        width={width}
        height={height}
      />`;
  }

  if (hasCode) {
    visuals += `
      {/* Code snippet */}
      <CodeSnippet
        progress={clampedProgress}
        width={width}
        height={height}
      />`;
  }

  if (hasServer) {
    visuals += `
      {/* Server/cloud visualization */}
      <ServerVisualization
        progress={clampedProgress}
        width={width}
        height={height}
      />`;
  }

  if (hasBrain) {
    visuals += `
      {/* Brain/idea visualization */}
      <IdeaVisualization
        progress={clampedProgress}
        width={width}
        height={height}
      />`;
  }

  if (hasFire) {
    visuals += `
      {/* Fire effect */}
      <FireEffect
        progress={clampedProgress}
        width={width}
        height={height}
      />`;
  }

  if (hasRocket) {
    visuals += `
      {/* Rocket launch */}
      <RocketLaunch
        progress={clampedProgress}
        width={width}
        height={height}
      />`;
  }

  return visuals || "{/* No specific visual elements for this scene */}";
}

/**
 * Generate the Sequence of scenes
 */
function generateSceneSequence(scenes: Scene[], prefix: string): string {
  let currentFrame = 0;
  const { fps } = { fps: 30 }; // Will be replaced by useVideoConfig

  const sequences = scenes.map((scene, index) => {
    const sceneFrames = Math.ceil((scene.endTime - scene.startTime) * fps);
    const seq = `      <Sequence
        from={${currentFrame}}
        duration={${sceneFrames}}
      >
        <${prefix}${index + 1} startFrame={${currentFrame}} />
      </Sequence>`;
    currentFrame += sceneFrames;
    return seq;
  });

  return sequences.join("\n");
}

/**
 * Generate helper functions for emotion tracking and word retrieval
 */
function generateHelperFunctions(
  scenes: Scene[],
  transcript: TranscriptSegment[],
  visualStyle: VisualStyle
): string {
  const allWords = transcript.flatMap(t => t.words.map(w => ({
    ...w,
    sceneIndex: t.sceneIndex,
    emoji: w.emoji || t.emoji,
  })));

  const emotionTimeline = scenes.map(s => ({
    startFrame: Math.round(s.startTime * 30),
    emotion: s.emotion,
  }));

  return `
// ============================================
// HELPER FUNCTIONS
// ============================================

/** Get current stickman emotion based on frame */
function getCurrentEmotion(frame: number, fps: number): Scene["emotion"] {
  const emotions = ${JSON.stringify(emotionTimeline, null, 2)};

  for (let i = emotions.length - 1; i >= 0; i--) {
    if (frame >= emotions[i].startFrame) {
      return emotions[i].emotion;
    }
  }
  return "normal";
}

/** Get all words for ViralSubtitles component */
function getAllWords() {
  return ${JSON.stringify(allWords, null, 2)};
}

/** Visual components for specific elements */

function MoneyVisualization({ progress, width, height, intensity }: { progress: number; width: number; height: number; intensity: string }) {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();

  return (
    <div style={{
      position: 'absolute',
      top: height * 0.3,
      left: width * 0.1,
      width: width * 0.8,
      height: height * 0.4,
      pointerEvents: 'none',
    }}>
      {/* Money stack animation - implemented in Stickman/ParticleSystem */}
    </div>
  );
}

function GrowthChart({ progress, width, height }: { progress: number; width: number; height: number }) {
  return (
    <div style={{
      position: 'absolute',
      top: height * 0.4,
      left: width * 0.15,
      width: width * 0.7,
      height: height * 0.3,
      border: '2px solid #FFD700',
      borderRadius: '12px',
      background: 'rgba(0, 0, 0, 0.3)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-around',
      padding: '20px',
      pointerEvents: 'none',
    }}>
      {[1, 2, 3, 4, 5].map((_, i) => (
        <div key={i} style={{
          width: '12%',
          height: \`\${interpolate(progress, [0, 1], [0, 20 + i * 15])}%\`,
          background: 'linear-gradient(180deg, #FFD700, #FFE164)',
          borderRadius: '4px 4px 0 0',
          transition: 'height 0.3s ease-out',
          opacity: progress > i * 0.15 ? 1 : 0,
        }} />
      ))}
    </div>
  );
}

function PhoneMockup({ progress, width, height }: { progress: number; width: number; height: number }) {
  return (
    <div style={{
      position: 'absolute',
      top: height * 0.25,
      left: width * 0.25,
      width: width * 0.5,
      height: height * 0.5,
      border: '4px solid #333',
      borderRadius: '24px',
      background: '#1a1a2e',
      boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
      transform: \`scale(\${interpolate(progress, [0, 0.3], [0.5, 1])})\`,
      pointerEvents: 'none',
    }}>
      <div style={{
        width: '100%',
        height: '100%',
        borderRadius: '20px',
        background: 'linear-gradient(180deg, #0f0f23, #1a1a3a)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}>
        <div style={{
          fontSize: 24,
          color: '#FFD700',
          fontWeight: 'bold',
          textAlign: 'center',
        }}>
          📱 APP DEMO
        </div>
      </div>
    </div>
  );
}

function CodeSnippet({ progress, width, height }: { progress: number; width: number; height: number }) {
  const lines = [
    "const viral = () => {",
    "  const hooks = ['🎯', '💰', '🚀'];",
    "  return hooks.map(h => <Reel />);",
    "};",
    "viral(); // 💸",
  ];

  return (
    <div style={{
      position: 'absolute',
      top: height * 0.3,
      left: width * 0.1,
      width: width * 0.8,
      height: height * 0.35,
      background: 'rgba(20, 20, 30, 0.9)',
      border: '1px solid #333',
      borderRadius: '12px',
      padding: '20px',
      fontFamily: 'Monospace',
      fontSize: 18,
      lineHeight: 1.6,
      color: '#00ff88',
      pointerEvents: 'none',
      overflow: 'hidden',
    }}>
      {lines.map((line, i) => (
        <div key={i} style={{
          opacity: progress > i * 0.15 ? 1 : 0,
          transform: \`translateX(\${interpolate(progress, [i * 0.15, i * 0.15 + 0.2], [-50, 0])}px)\`,
          transition: 'all 0.3s ease-out',
        }}>
          {line}
        </div>
      ))}
    </div>
  );
}

function ServerVisualization({ progress, width, height }: { progress: number; width: number; height: number }) {
  return (
    <div style={{
      position: 'absolute',
      top: height * 0.35,
      left: width * 0.2,
      width: width * 0.6,
      height: height * 0.3,
      display: 'flex',
      gap: '10px',
      justifyContent: 'center',
      alignItems: 'flex-end',
      pointerEvents: 'none',
    }}>
      {[1, 2, 3, 4].map((_, i) => (
        <div key={i} style={{
          width: '40px',
          height: \`\${interpolate(progress, [0, 1], [0, 60 + i * 20])}px\`,
          background: 'linear-gradient(180deg, #00d4ff, #0099cc)',
          borderRadius: '8px 8px 0 0',
          boxShadow: '0 0 20px rgba(0, 212, 255, 0.5)',
          position: 'relative',
        }}>
          <div style={{
            position: 'absolute',
            top: '-8px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '60px',
            height: '8px',
            background: '#1a1a2e',
            borderRadius: '4px 4px 0 0',
          }} />
        </div>
      ))}
    </div>
  );
}

function IdeaVisualization({ progress, width, height }: { progress: number; width: number; height: number }) {
  return (
    <div style={{
      position: 'absolute',
      top: height * 0.2,
      left: width * 0.3,
      width: width * 0.4,
      height: height * 0.3,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
    }}>
      <div style={{
        fontSize: 80,
        transform: \`scale(\${interpolate(progress, [0, 0.5], [0, 1])}) rotate(\${interpolate(progress, [0, 1], [0, 360])}deg)\`,
        filter: 'drop-shadow(0 0 20px #FFD700)',
      }}>
        💡
      </div>
      <div style={{
        marginTop: 20,
        fontSize: 24,
        color: '#FFD700',
        fontWeight: 'bold',
        textAlign: 'center',
        opacity: progress > 0.5 ? 1 : 0,
      }}>
        IDEIA VIRAL!
      </div>
    </div>
  );
}

function FireEffect({ progress, width, height }: { progress: number; width: number; height: number }) {
  return (
    <div style={{
      position: 'absolute',
      bottom: height * 0.1,
      left: width * 0.2,
      width: width * 0.6,
      height: height * 0.2,
      background: \`radial-gradient(ellipse at center, rgba(255,100,0,\${progress * 0.5}) 0%, transparent 70%)\`,
      borderRadius: '50%',
      pointerEvents: 'none',
      filter: 'blur(20px)',
    }} />
  );
}

function RocketLaunch({ progress, width, height }: { progress: number; width: number; height: number }) {
  const y = interpolate(progress, [0, 1], [height * 0.8, -height * 0.5]);
  const scale = interpolate(progress, [0, 0.3, 1], [0.5, 1, 0.3]);

  return (
    <div style={{
      position: 'absolute',
      left: width * 0.5 - 30,
      top: y,
      transform: \`scale(\${scale})\`,
      pointerEvents: 'none',
      zIndex: 10,
    }}>
      <div style={{ fontSize: 60 }}>🚀</div>
      <div style={{
        width: 20,
        height: 40,
        background: 'linear-gradient(180deg, #ff6600, #ffcc00)',
        borderRadius: '10px 10px 0 0',
        marginLeft: 20,
        filter: 'blur(5px)',
      }} />
    </div>
  );
}
`;
}

/**
 * Write the generated composition to file
 */
export async function writeComposition(
  analysis: VideoAnalysis,
  options: GenerationOptions
): Promise<string> {
  const code = generateComposition(analysis, options);

  const fs = await import("fs");
  const path = await import("path");

  // Ensure directory exists
  const dir = path.dirname(options.outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(options.outputPath, code, "utf-8");

  return options.outputPath;
}

/**
 * Generate a composition optimized for a specific viral format
 */
export function generateViralFormat(
  analysis: VideoAnalysis,
  format: "reels" | "shorts" | "tiktok" = "reels"
): Partial<GenerationOptions> {
  const specs = {
    reels: { width: 1080, height: 1920, fps: 30, maxDuration: 90 },
    shorts: { width: 1080, height: 1920, fps: 30, maxDuration: 60 },
    tiktok: { width: 1080, height: 1920, fps: 30, maxDuration: 60 },
  };

  const spec = specs[format];

  return {
    // Adjust scene timing for format
    maxSceneDuration: spec.maxDuration / Math.max(analysis.scenes.length, 1) * 1.5,
  };
}