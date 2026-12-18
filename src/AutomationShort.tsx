
import React from "react";
import { Sequence, Audio, useCurrentFrame, useVideoConfig, interpolate, spring, staticFile } from "remotion";
import { Stickman } from "./Stickman";
import { Background } from "./Background";
import { ViralSubtitles } from "./ViralSubtitles";
import { ParticleSystem } from "./ParticleSystem";

/**
 * ViralRecreated_source
 * Auto-generated from viral video analysis
 * Duration: 526.0s | 12 scenes
 *
 * Reference video structure mapped to stickman viral format
 */

// ============================================
// SCENE DEFINITIONS
// ============================================


// ============================================
// Scene 1: Stickman video tutorial intro showing app UI and animated ch...
// Time: 0.0s - 6.0s (6.0s)
// Emotion: normal | Background: matrix
// ============================================

const Scene1: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame() - startFrame;
  const sceneDuration = 6.000;
  const sceneFrames = Math.ceil(sceneDuration * fps);
  const progress = frame / sceneFrames;

  // Clamp progress
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Background */}
      <Background
        type="matrix"
        progress={clampedProgress}
        width={width}
        height={height}
      />

      {/* Stickman */}
      <Stickman
        emotion="normal"
        frame={frame}
        fps={fps}
        width={width}
        height={height}
        scale={1}
        showAccessories={false}
      />

      {/* Scene-specific visual elements */}
      
      {/* Phone mockup */}
      <PhoneMockup
        progress={clampedProgress}
        width={width}
        height={height}
      />
    </>
  );
};


// ============================================
// Scene 2: Explaining the workflow showing code interface and generatio...
// Time: 6.3s - 17.6s (11.3s)
// Emotion: normal | Background: matrix
// ============================================

const Scene2: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame() - startFrame;
  const sceneDuration = 11.250;
  const sceneFrames = Math.ceil(sceneDuration * fps);
  const progress = frame / sceneFrames;

  // Clamp progress
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Background */}
      <Background
        type="matrix"
        progress={clampedProgress}
        width={width}
        height={height}
      />

      {/* Stickman */}
      <Stickman
        emotion="normal"
        frame={frame}
        fps={fps}
        width={width}
        height={height}
        scale={1}
        showAccessories={false}
      />

      {/* Scene-specific visual elements */}
      
      {/* Code snippet */}
      <CodeSnippet
        progress={clampedProgress}
        width={width}
        height={height}
      />
    </>
  );
};


// ============================================
// Scene 3: Displaying YouTube channel stats and viral video metrics sho...
// Time: 17.9s - 29.1s (11.3s)
// Emotion: rico | Background: matrix
// ============================================

const Scene3: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame() - startFrame;
  const sceneDuration = 11.250;
  const sceneFrames = Math.ceil(sceneDuration * fps);
  const progress = frame / sceneFrames;

  // Clamp progress
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Background */}
      <Background
        type="matrix"
        progress={clampedProgress}
        width={width}
        height={height}
      />

      {/* Stickman */}
      <Stickman
        emotion="rico"
        frame={frame}
        fps={fps}
        width={width}
        height={height}
        scale={1}
        showAccessories={true}
      />

      {/* Scene-specific visual elements */}
      
      {/* Growth chart */}
      <GrowthChart
        progress={clampedProgress}
        width={width}
        height={height}
      />
    </>
  );
};


// ============================================
// Scene 4: Wild west stickman duel animation demonstrating physics and ...
// Time: 29.4s - 40.7s (11.3s)
// Emotion: surpreso | Background: wallstreet
// ============================================

const Scene4: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame() - startFrame;
  const sceneDuration = 11.250;
  const sceneFrames = Math.ceil(sceneDuration * fps);
  const progress = frame / sceneFrames;

  // Clamp progress
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Background */}
      <Background
        type="wallstreet"
        progress={clampedProgress}
        width={width}
        height={height}
      />

      {/* Stickman */}
      <Stickman
        emotion="surpreso"
        frame={frame}
        fps={fps}
        width={width}
        height={height}
        scale={1}
        showAccessories={false}
      />

      {/* Scene-specific visual elements */}
      {/* No specific visual elements for this scene */}
    </>
  );
};


// ============================================
// Scene 5: Showing various stickman scenario previews including scienti...
// Time: 41.0s - 47.0s (6.0s)
// Emotion: evil | Background: matrix
// ============================================

const Scene5: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame() - startFrame;
  const sceneDuration = 6.000;
  const sceneFrames = Math.ceil(sceneDuration * fps);
  const progress = frame / sceneFrames;

  // Clamp progress
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Background */}
      <Background
        type="matrix"
        progress={clampedProgress}
        width={width}
        height={height}
      />

      {/* Stickman */}
      <Stickman
        emotion="evil"
        frame={frame}
        fps={fps}
        width={width}
        height={height}
        scale={1}
        showAccessories={false}
      />

      {/* Scene-specific visual elements */}
      {/* No specific visual elements for this scene */}
    </>
  );
};


// ============================================
// Scene 6: Step 1 tutorial screen: Installing Claude skill with step-by...
// Time: 47.3s - 58.5s (11.3s)
// Emotion: normal | Background: matrix
// ============================================

const Scene6: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame() - startFrame;
  const sceneDuration = 11.250;
  const sceneFrames = Math.ceil(sceneDuration * fps);
  const progress = frame / sceneFrames;

  // Clamp progress
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Background */}
      <Background
        type="matrix"
        progress={clampedProgress}
        width={width}
        height={height}
      />

      {/* Stickman */}
      <Stickman
        emotion="normal"
        frame={frame}
        fps={fps}
        width={width}
        height={height}
        scale={1}
        showAccessories={false}
      />

      {/* Scene-specific visual elements */}
      {/* No specific visual elements for this scene */}
    </>
  );
};


// ============================================
// Scene 7: Demonstrating plugin upload in Claude settings and ElevenLab...
// Time: 58.8s - 70.0s (11.3s)
// Emotion: normal | Background: matrix
// ============================================

const Scene7: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame() - startFrame;
  const sceneDuration = 11.250;
  const sceneFrames = Math.ceil(sceneDuration * fps);
  const progress = frame / sceneFrames;

  // Clamp progress
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Background */}
      <Background
        type="matrix"
        progress={clampedProgress}
        width={width}
        height={height}
      />

      {/* Stickman */}
      <Stickman
        emotion="normal"
        frame={frame}
        fps={fps}
        width={width}
        height={height}
        scale={1}
        showAccessories={false}
      />

      {/* Scene-specific visual elements */}
      
      {/* Server/cloud visualization */}
      <ServerVisualization
        progress={clampedProgress}
        width={width}
        height={height}
      />
    </>
  );
};


// ============================================
// Scene 8: Step 2 & 3 tutorial screens: Creating animated video and sel...
// Time: 70.3s - 81.6s (11.3s)
// Emotion: normal | Background: matrix
// ============================================

const Scene8: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame() - startFrame;
  const sceneDuration = 11.250;
  const sceneFrames = Math.ceil(sceneDuration * fps);
  const progress = frame / sceneFrames;

  // Clamp progress
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Background */}
      <Background
        type="matrix"
        progress={clampedProgress}
        width={width}
        height={height}
      />

      {/* Stickman */}
      <Stickman
        emotion="normal"
        frame={frame}
        fps={fps}
        width={width}
        height={height}
        scale={1}
        showAccessories={false}
      />

      {/* Scene-specific visual elements */}
      
      {/* Brain/idea visualization */}
      <IdeaVisualization
        progress={clampedProgress}
        width={width}
        height={height}
      />
    </>
  );
};


// ============================================
// Scene 9: Generating script and voiceover in ElevenLabs with settings ...
// Time: 81.9s - 93.1s (11.3s)
// Emotion: normal | Background: matrix
// ============================================

const Scene9: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame() - startFrame;
  const sceneDuration = 11.250;
  const sceneFrames = Math.ceil(sceneDuration * fps);
  const progress = frame / sceneFrames;

  // Clamp progress
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Background */}
      <Background
        type="matrix"
        progress={clampedProgress}
        width={width}
        height={height}
      />

      {/* Stickman */}
      <Stickman
        emotion="normal"
        frame={frame}
        fps={fps}
        width={width}
        height={height}
        scale={1}
        showAccessories={false}
      />

      {/* Scene-specific visual elements */}
      {/* No specific visual elements for this scene */}
    </>
  );
};


// ============================================
// Scene 10: Step 5 tutorial screen: Finalizing animation and narration i...
// Time: 93.4s - 104.7s (11.3s)
// Emotion: normal | Background: matrix
// ============================================

const Scene10: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame() - startFrame;
  const sceneDuration = 11.250;
  const sceneFrames = Math.ceil(sceneDuration * fps);
  const progress = frame / sceneFrames;

  // Clamp progress
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Background */}
      <Background
        type="matrix"
        progress={clampedProgress}
        width={width}
        height={height}
      />

      {/* Stickman */}
      <Stickman
        emotion="normal"
        frame={frame}
        fps={fps}
        width={width}
        height={height}
        scale={1}
        showAccessories={false}
      />

      {/* Scene-specific visual elements */}
      {/* No specific visual elements for this scene */}
    </>
  );
};


// ============================================
// Scene 11: Final animated pigeon story showing soldiers in forest trenc...
// Time: 105.0s - 116.2s (11.3s)
// Emotion: triste | Background: wallstreet
// ============================================

const Scene11: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame() - startFrame;
  const sceneDuration = 11.250;
  const sceneFrames = Math.ceil(sceneDuration * fps);
  const progress = frame / sceneFrames;

  // Clamp progress
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Background */}
      <Background
        type="wallstreet"
        progress={clampedProgress}
        width={width}
        height={height}
      />

      {/* Stickman */}
      <Stickman
        emotion="triste"
        frame={frame}
        fps={fps}
        width={width}
        height={height}
        scale={1}
        showAccessories={false}
      />

      {/* Scene-specific visual elements */}
      {/* No specific visual elements for this scene */}
    </>
  );
};


// ============================================
// Scene 12: Conclusion tutorial recap, plan comparisons, and call to act...
// Time: 116.5s - 127.8s (11.3s)
// Emotion: rico | Background: matrix
// ============================================

const Scene12: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame() - startFrame;
  const sceneDuration = 11.250;
  const sceneFrames = Math.ceil(sceneDuration * fps);
  const progress = frame / sceneFrames;

  // Clamp progress
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return (
    <>
      {/* Background */}
      <Background
        type="matrix"
        progress={clampedProgress}
        width={width}
        height={height}
      />

      {/* Stickman */}
      <Stickman
        emotion="rico"
        frame={frame}
        fps={fps}
        width={width}
        height={height}
        scale={1}
        showAccessories={true}
      />

      {/* Scene-specific visual elements */}
      {/* No specific visual elements for this scene */}
    </>
  );
};


// ============================================
// MAIN COMPOSITION
// ============================================

interface ViralRecreated_sourceProps {
  /** Start from a specific scene (for testing) */
  startScene?: number;
}

export const ViralRecreated_source: React.FC<ViralRecreated_sourceProps> = ({ startScene = 0 }) => {
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const frame = useCurrentFrame();

  // Calculate total duration from scenes
  const totalDuration = 127.79999999999998;
  const totalFrames = Math.ceil(totalDuration * fps);

  return (
    <>
      {/* Narration audio */}
      <Audio
        src={staticFile("narration.mp3")}
        startFrom={0}
        endAt={totalFrames}
      />

      {/* Background music/audio */}
      <Audio
        src={staticFile("audio.mp3")}
        startFrom={0}
        endAt={totalFrames}
        volume={0.15}
      />

      {/* Render scenes in sequence */}
      <Sequence
        from={0}
        duration={180}
      >
        <Scene1 startFrame={0} />
      </Sequence>
      <Sequence
        from={180}
        duration={338}
      >
        <Scene2 startFrame={180} />
      </Sequence>
      <Sequence
        from={518}
        duration={338}
      >
        <Scene3 startFrame={518} />
      </Sequence>
      <Sequence
        from={856}
        duration={338}
      >
        <Scene4 startFrame={856} />
      </Sequence>
      <Sequence
        from={1194}
        duration={180}
      >
        <Scene5 startFrame={1194} />
      </Sequence>
      <Sequence
        from={1374}
        duration={338}
      >
        <Scene6 startFrame={1374} />
      </Sequence>
      <Sequence
        from={1712}
        duration={338}
      >
        <Scene7 startFrame={1712} />
      </Sequence>
      <Sequence
        from={2050}
        duration={338}
      >
        <Scene8 startFrame={2050} />
      </Sequence>
      <Sequence
        from={2388}
        duration={338}
      >
        <Scene9 startFrame={2388} />
      </Sequence>
      <Sequence
        from={2726}
        duration={338}
      >
        <Scene10 startFrame={2726} />
      </Sequence>
      <Sequence
        from={3064}
        duration={338}
      >
        <Scene11 startFrame={3064} />
      </Sequence>
      <Sequence
        from={3402}
        duration={338}
      >
        <Scene12 startFrame={3402} />
      </Sequence>

      {/* Particle system (persists across scenes) */}
      <ParticleSystem
        startFrame={0}
        endFrame={totalFrames}
        emotion={getCurrentEmotion(frame, fps)}
        intensity="high"
        width={width}
        height={height}
      />

      {/* Viral subtitles (word-by-word) */}
      <ViralSubtitles
        words={getAllWords()}
        fps={fps}
        width={width}
        height={height}
        style="glassmorphism"
      />
    </>
  );
};


// ============================================
// HELPER FUNCTIONS
// ============================================

/** Get current stickman emotion based on frame */
function getCurrentEmotion(frame: number, fps: number): Scene["emotion"] {
  const emotions = [
  {
    "startFrame": 0,
    "emotion": "normal"
  },
  {
    "startFrame": 189,
    "emotion": "normal"
  },
  {
    "startFrame": 536,
    "emotion": "rico"
  },
  {
    "startFrame": 882,
    "emotion": "surpreso"
  },
  {
    "startFrame": 1229,
    "emotion": "evil"
  },
  {
    "startFrame": 1418,
    "emotion": "normal"
  },
  {
    "startFrame": 1764,
    "emotion": "normal"
  },
  {
    "startFrame": 2111,
    "emotion": "normal"
  },
  {
    "startFrame": 2457,
    "emotion": "normal"
  },
  {
    "startFrame": 2803,
    "emotion": "normal"
  },
  {
    "startFrame": 3150,
    "emotion": "triste"
  },
  {
    "startFrame": 3496,
    "emotion": "rico"
  }
];

  for (let i = emotions.length - 1; i >= 0; i--) {
    if (frame >= emotions[i].startFrame) {
      return emotions[i].emotion;
    }
  }
  return "normal";
}

/** Get all words for ViralSubtitles component */
function getAllWords() {
  return [
  {
    "word": "Hoje",
    "start": 0,
    "end": 200,
    "sceneIndex": 1
  },
  {
    "word": "eu",
    "start": 200,
    "end": 350,
    "sceneIndex": 1
  },
  {
    "word": "vou",
    "start": 350,
    "end": 500,
    "sceneIndex": 1
  },
  {
    "word": "te",
    "start": 500,
    "end": 650,
    "sceneIndex": 1
  },
  {
    "word": "mostrar",
    "start": 650,
    "end": 1100,
    "sceneIndex": 1
  },
  {
    "word": "um",
    "start": 1100,
    "end": 1250,
    "sceneIndex": 1
  },
  {
    "word": "dos",
    "start": 1250,
    "end": 1450,
    "sceneIndex": 1
  },
  {
    "word": "jeitos",
    "start": 1450,
    "end": 1800,
    "sceneIndex": 1
  },
  {
    "word": "mais",
    "start": 1800,
    "end": 2100,
    "sceneIndex": 1
  },
  {
    "word": "malucos",
    "start": 2100,
    "end": 2650,
    "sceneIndex": 1
  },
  {
    "word": "de",
    "start": 2650,
    "end": 2800,
    "sceneIndex": 1
  },
  {
    "word": "criar",
    "start": 2800,
    "end": 3150,
    "sceneIndex": 1
  },
  {
    "word": "vídeos",
    "start": 3150,
    "end": 3550,
    "sceneIndex": 1
  },
  {
    "word": "animados",
    "start": 3550,
    "end": 4050,
    "sceneIndex": 1
  },
  {
    "word": "que",
    "start": 4050,
    "end": 4250,
    "sceneIndex": 1
  },
  {
    "word": "viralizam",
    "start": 4250,
    "end": 4850,
    "sceneIndex": 1
  },
  {
    "word": "usando",
    "start": 4850,
    "end": 5250,
    "sceneIndex": 1
  },
  {
    "word": "só",
    "start": 5250,
    "end": 5500,
    "sceneIndex": 1
  },
  {
    "word": "o",
    "start": 5500,
    "end": 5600,
    "sceneIndex": 1
  },
  {
    "word": "Claude.",
    "start": 5600,
    "end": 6000,
    "sceneIndex": 1
  }
];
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
          height: `${interpolate(progress, [0, 1], [0, 20 + i * 15])}%`,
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
      transform: `scale(${interpolate(progress, [0, 0.3], [0.5, 1])})`,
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
          transform: `translateX(${interpolate(progress, [i * 0.15, i * 0.15 + 0.2], [-50, 0])}px)`,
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
          height: `${interpolate(progress, [0, 1], [0, 60 + i * 20])}px`,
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
        transform: `scale(${interpolate(progress, [0, 0.5], [0, 1])}) rotate(${interpolate(progress, [0, 1], [0, 360])}deg)`,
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
      background: `radial-gradient(ellipse at center, rgba(255,100,0,${progress * 0.5}) 0%, transparent 70%)`,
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
      transform: `scale(${scale})`,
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


export default ViralRecreated_source;
export { ViralRecreated_source as AutomationShort };
