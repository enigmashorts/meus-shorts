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
// IMAGE FILES: 8 images
// ==========================================
const IMAGE_FILES = [
  "images/scene1_saint_nicholas.jpg",
  "images/scene2_secret_gifts.jpg",
  "images/scene3_gold_bags.jpg",
  "images/scene4_sinterklaas.jpg",
  "images/scene5_vintage_santa.jpg",
  "images/scene6_modern_illustration.jpg",
  "images/scene7_santa_claus.jpg",
  "images/scene8_legend_santa.jpg",
];

// ==========================================
// STYLE CONSTANTS
// ==========================================
const FONT_FAMILY = "Arial Black, Arial, sans-serif";
const ACTIVE_WORD_COLOR = "#FFFF00"; // Yellow
const INACTIVE_WORD_COLOR = "#FFFFFF"; // White
const OUTLINE_COLOR = "#000000";
const SHADOW_COLOR = "rgba(0, 0, 0, 0.9)";

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export const ModernViralShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // 1. Current time in milliseconds for subtitle sync
  const currentTimeMs = (frame / fps) * 1000;
  const currentTime = frame / fps;

  // 2. Image cycling logic: proportional over total narration duration
  const totalDuration = durationInFrames / fps;
  const imageDuration = totalDuration / IMAGE_FILES.length;

  const activeImageIndex = Math.min(
    Math.floor(currentTime / imageDuration),
    IMAGE_FILES.length - 1
  );

  const segmentProgress = (currentTime % imageDuration) / imageDuration;

  // Ken Burns zoom
  const zoom = interpolate(segmentProgress, [0, 1], [1, 1.05], {
    extrapolateRight: "clamp",
  });

  // Find active group and active word based on milliseconds
  const activeGroup = wordGroups.find(
    (g) => currentTimeMs >= g.start && currentTimeMs < g.end
  );
  const activeWord = words.find(
    (w) => currentTimeMs >= w.start && currentTimeMs < w.end
  );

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

      {/* Image with Ken Burns */}
      <div
        style={{
          position: "absolute",
          inset: "10% 0",
          width: "100%",
          height: "80%",
          overflow: "hidden",
          boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
        }}
      >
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

      {/* Subtitles */}
      <div
        style={{
          position: "absolute",
          bottom: "25%",
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 10%",
          pointerEvents: "none",
        }}
      >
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
              const progress = Math.min((currentTimeMs - w.start) / 150, 1);
              scale = easeOutBack(progress);
            }

            return (
              <span
                key={`${w.word}-${i}`}
                style={{
                  color: isActive ? ACTIVE_WORD_COLOR : INACTIVE_WORD_COLOR,
                  display: "inline-block",
                  transform: `scale(${scale})`,
                  filter: isActive
                    ? "drop-shadow(0 0 15px rgba(255, 255, 0, 0.6))"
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
