import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
  Audio,
  interpolate,
  Img,
} from "remotion";
import captionsData from "../public/captions.json";

// ==========================================
// WORD BOUNDARIES from public/captions.json
// ==========================================
interface WordBoundary {
  word: string;
  start: number;
  end: number;
}

const words: WordBoundary[] = captionsData;

// ==========================================
// 8 SCENE TIMESTAMP INTERVALS
// Define explicit [startSec, endSec] intervals for 8 scenes
// covering 0s to full audio duration (29.376s) based on narration segments.
// Each scene corresponds to a portion of the story in exact order.
// Scenes are mapped to narrative segments based on word timestamps.
// ==========================================
const SCENE_TIMESTAMPS: [number, number][] = [
  // [start_sec, end_sec] for each of the 8 scenes
  // Segments derived from captions.json word timestamps, covering 0s to 29.376s
  [0, 3.5],
  [3.5, 7.0],
  [7.0, 10.5],
  [10.5, 14.0],
  [14.0, 17.5],
  [17.5, 21.0],
  [21.0, 24.5],
  [24.5, 29.376],
];

// ==========================================
// IMAGE FILES: 8 images
// ==========================================
const IMAGE_FILES = [
  "images/scene1.jpg",
  "images/scene2.jpg",
  "images/scene3.jpg",
  "images/scene4.jpg",
  "images/scene5.jpg",
  "images/scene6.jpg",
  "images/scene7.jpg",
  "images/scene8.jpg",
];

// ==========================================
// SUBTITLE GROUPING: 2-3 words per block
// ==========================================
interface WordGroup {
  words: WordBoundary[];
  start: number;
  end: number;
}

const wordGroups: WordGroup[] = (() => {
  const groups: WordGroup[] = [];
  for (let i = 0; i < words.length; i += 2) {
    const groupWords = words.slice(i, i + 2);
    // If the next word is very short or it's the last word, add it to this group
    if (words[i + 2] && (words[i + 2].word.length <= 3 || i + 3 === words.length)) {
      groupWords.push(words[i + 2]);
      i++;
    }
    groups.push({
      words: groupWords,
      start: groupWords[0].start,
      end: groupWords[groupWords.length - 1].end,
    });
  }
  return groups;
})();

// ==========================================
// STYLE CONSTANTS
// ==========================================
const FONT_FAMILY = "Arial Black, Arial, sans-serif";
const ACTIVE_WORD_COLOR = "#FFD700"; // Bright yellow for active words
const INACTIVE_WORD_COLOR = "#FFFFFF"; // Bold white
const OUTLINE_COLOR = "#000000";
const SHADOW_COLOR = "rgba(0, 0, 0, 0.95)";

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export const ModernViralShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // 1. Current time in milliseconds for subtitle sync
  // Use fps from video config to convert frames to milliseconds precisely
  const currentTimeMs = frame * (1000 / fps);
  const currentTime = frame / fps;

  // 2. Scene timing: match current time to explicit 8-scene timestamp intervals
  // Find which scene interval the current frame falls into, in exact order
  let activeImageIndex = 0;
  const currentTimeSec = currentTime;
  for (let i = 0; i < SCENE_TIMESTAMPS.length; i++) {
    const [startSec, endSec] = SCENE_TIMESTAMPS[i];
    if (currentTimeSec >= startSec && currentTimeSec < endSec) {
      activeImageIndex = i;
      break;
    }
  }

  // Also use total duration for segment progress (Ken Burns)
  const totalDurationSec = durationInFrames / fps;

  const segmentProgress = (currentTime % totalDurationSec) / totalDurationSec;

  // Ken Burns zoom
  const zoom = interpolate(segmentProgress, [0, 1], [1, 1.05], {
    extrapolateRight: "clamp",
  });

  // Find active group and active word based on milliseconds
  // Using exact currentTimeMs derived from fps-based calculation for precise sync
  const activeGroup = wordGroups.find(
    (g) => currentTimeMs >= g.start && currentTimeMs < g.end
  );
  const activeWord = words.find(
    (w) => currentTimeMs >= w.start && currentTimeMs < w.end
  );

  const captionContainerStyle = {
    position: "absolute",
    bottom: "24%",  // Positioned in the lower-middle safe zone (YouTube/TikTok UI safe)
    width: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "0 10%",
    pointerEvents: "none",
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f19" }}>
      {/* Background with radial glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 30%, #1e293b 0%, #0b0f19 70%)",
        }}
      />

      {/* Image with Ken Burns - scene container, filling full vertical screen */}
      <div style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "hidden" }}>
        <Img
          src={staticFile(IMAGE_FILES[activeImageIndex])}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom})`,
          }}
        />
      </div>

      {/* Subtitles - SEPARATE container outside scene image so scene transitions/opacities
          NEVER affect caption visibility */}
      <div style={captionContainerStyle}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "15px",
            textAlign: "center",
            fontFamily: FONT_FAMILY,
            fontSize: "55px",
            fontWeight: 900,
            textTransform: "uppercase",
            textShadow: `
              -2px -2px 0px ${OUTLINE_COLOR},
               2px -2px 0px ${OUTLINE_COLOR},
              -2px  2px 0px ${OUTLINE_COLOR},
               2px  2px 0px ${OUTLINE_COLOR},
               0px  5px 10px ${SHADOW_COLOR}
            `,
          }}
        >
          {activeGroup?.words.map((w, i) => {
            const isActive =
              activeWord?.word === w.word && activeWord?.start === w.start;

            // Pop-in animation for active word
            let scale = 1;
            if (isActive) {
              const progress = Math.min((currentTimeMs - (w.start - 150)) / 150, 1);
              scale = easeOutBack(progress);
            }

            return (
              <span
                key={`${w.word}-${i}`}
                style={{
                  color: isActive ? ACTIVE_WORD_COLOR : INACTIVE_WORD_COLOR,
                  display: "inline-block",
                  transform: `scale(${scale})`,
                  fontSize: "64px",
                  margin: "0 10px",
                  textShadow: `
                    0px 4px 12px rgba(0,0,0,0.95)
                  `,
                  filter: isActive
                    ? "drop-shadow(0 0 15px rgba(255, 215, 0, 0.6))"
                    : "none",
                }}
              >
                {w.word}
              </span>
            );
          })}
        </div>
      </div>

      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, transparent 70%, rgba(0,0,0,0.8) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Narration Audio */}
      <Audio src={staticFile("narration.mp3")} />
    </AbsoluteFill>
  );
};

export default ModernViralShort;
