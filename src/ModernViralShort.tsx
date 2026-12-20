import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
  Audio,
  interpolate,
  Sequence,
  Img,
} from "remotion";

// ==========================================
// WORD BOUNDARIES from public/narration_words.json
// ==========================================
interface WordBoundary {
  word: string;
  start: number;
  end: number;
}

const words: WordBoundary[] = [
  { "word": "Sabias", "start": 0.104, "end": 0.536 },
  { "word": "que", "start": 0.575, "end": 0.627 },
  { "word": "a", "start": 0.653, "end": 0.679 },
  { "word": "Mona", "start": 0.692, "end": 0.901 },
  { "word": "Lisa", "start": 0.927, "end": 1.202 },
  { "word": "nem", "start": 1.215, "end": 1.319 },
  { "word": "sempre", "start": 1.358, "end": 1.607 },
  { "word": "foi", "start": 1.633, "end": 1.737 },
  { "word": "famosa", "start": 1.763, "end": 2.312 },
  { "word": "Em 1911", "start": 3.252, "end": 4.519 },
  { "word": "Vincenzo", "start": 4.715, "end": 5.173 },
  { "word": "Peruggia", "start": 5.225, "end": 5.813 },
  { "word": "um", "start": 5.995, "end": 6.074 },
  { "word": "funcionário", "start": 6.1, "end": 6.635 },
  { "word": "do", "start": 6.662, "end": 6.727 },
  { "word": "museu", "start": 6.74, "end": 7.132 },
  { "word": "roubou-a", "start": 7.354, "end": 7.798 },
  { "word": "do", "start": 7.837, "end": 7.916 },
  { "word": "Louvre", "start": 7.942, "end": 8.151 },
  { "word": "simplesmente", "start": 8.242, "end": 8.738 },
  { "word": "escondendo-a", "start": 8.765, "end": 9.287 },
  { "word": "debaixo", "start": 9.326, "end": 9.64 },
  { "word": "do", "start": 9.679, "end": 9.744 },
  { "word": "casaco", "start": 9.757, "end": 10.267 },
  { "word": "O", "start": 11.181, "end": 11.246 },
  { "word": "quadro", "start": 11.312, "end": 11.612 },
  { "word": "ficou", "start": 11.638, "end": 11.873 },
  { "word": "desaparecido", "start": 11.926, "end": 12.396 },
  { "word": "por", "start": 12.461, "end": 12.553 },
  { "word": "dois", "start": 12.592, "end": 12.814 },
  { "word": "anos", "start": 12.814, "end": 13.127 },
  { "word": "tornando-se", "start": 13.349, "end": 13.78 },
  { "word": "uma", "start": 13.82, "end": 13.911 },
  { "word": "sensação", "start": 13.963, "end": 14.394 },
  { "word": "mundial", "start": 14.407, "end": 14.917 },
  { "word": "Peruggia", "start": 15.883, "end": 16.34 },
  { "word": "foi", "start": 16.367, "end": 16.484 },
  { "word": "apanhado", "start": 16.523, "end": 16.941 },
  { "word": "quando", "start": 16.994, "end": 17.163 },
  { "word": "tentou", "start": 17.176, "end": 17.425 },
  { "word": "vendê-la", "start": 17.438, "end": 17.803 },
  { "word": "em", "start": 17.816, "end": 17.869 },
  { "word": "Itália", "start": 17.934, "end": 18.457 },
  { "word": "e", "start": 18.731, "end": 18.796 },
  { "word": "a", "start": 18.822, "end": 18.848 },
  { "word": "obra-prima", "start": 18.875, "end": 19.292 },
  { "word": "regressou", "start": 19.319, "end": 19.671 },
  { "word": "finalmente", "start": 19.684, "end": 20.155 },
  { "word": "a", "start": 20.155, "end": 20.233 },
  { "word": "casa", "start": 20.233, "end": 20.664 },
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
    // If the next word is very short or it's the last word, maybe add it to this group
    if (words[i+2] && (words[i+2].word.length <= 3 || i + 3 === words.length)) {
       groupWords.push(words[i+2]);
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
// IMAGE SWITCHING: 4 images, cycle every 2.8s
// ==========================================
const IMAGE_DURATION = 2.8;
const IMAGE_FILES = [
  "images/leonardo-mona-lisa.jpg",
  "images/mona-lisa-louvre.jpg",
  "images/mona-lisa.jpg",
  "images/peruggia-heist.jpg",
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
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Image cycling logic
  const activeImageIndex = Math.floor(currentTime / IMAGE_DURATION) % IMAGE_FILES.length;
  const segmentProgress = (currentTime % IMAGE_DURATION) / IMAGE_DURATION;

  // Ken Burns zoom & movement
  const zoom = interpolate(segmentProgress, [0, 1], [1, 1.15], { extrapolateRight: "clamp" });
  const rotation = interpolate(segmentProgress, [0, 1], [-1, 1], { extrapolateRight: "clamp" });
  const translateX = interpolate(segmentProgress, [0, 1], [-10, 10], { extrapolateRight: "clamp" });

  // Find active group and active word
  const activeGroup = wordGroups.find(g => currentTime >= g.start && currentTime < g.end);
  const activeWord = words.find(w => currentTime >= w.start && currentTime < w.end);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f19" }}>
      {/* Background with radial glow */}
      <div style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(circle at 50% 30%, #1e293b 0%, #0b0f19 70%)",
      }} />

      {/* Image with Ken Burns */}
      <div style={{
        position: "absolute",
        inset: "10% 5%",
        borderRadius: "32px",
        overflow: "hidden",
        boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
        transform: `rotate(${rotation}deg) translateX(${translateX}px)`,
      }}>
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

      {/* Transition SFX */}
      {[2.8, 5.6, 8.4, 11.2, 14.0, 16.8, 19.6].map((t) => (
        <Sequence from={Math.round(t * fps)} key={t}>
          <Audio
            src={staticFile("sfx/whoosh-short.wav")}
            volume={0.08}
          />
        </Sequence>
      ))}

      {/* Subtitles */}
      <div style={{
        position: "absolute",
        bottom: "25%",
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 10%",
        pointerEvents: "none",
      }}>
        <div style={{
          display: "flex",
          flexWrap: "nowrap",
          gap: "15px",
          textAlign: "center",
          fontFamily: FONT_FAMILY,
          fontSize: "90px",
          fontWeight: 900,
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          textShadow: `
            -4px -4px 0px ${OUTLINE_COLOR},
             4px -4px 0px ${OUTLINE_COLOR},
            -4px  4px 0px ${OUTLINE_COLOR},
             4px  4px 0px ${OUTLINE_COLOR},
             0px  10px 25px ${SHADOW_COLOR}
          `,
        }}>
          {activeGroup?.words.map((w, i) => {
            const isActive = activeWord?.word === w.word && activeWord?.start === w.start;

            // Pop-in animation for active word
            let scale = 1;
            if (isActive) {
              const progress = Math.min((currentTime - w.start) / 0.15, 1);
              scale = easeOutBack(progress);
            }

            return (
              <span
                key={`${w.word}-${i}`}
                style={{
                  color: isActive ? ACTIVE_WORD_COLOR : INACTIVE_WORD_COLOR,
                  display: "inline-block",
                  transform: `scale(${scale})`,
                  filter: isActive ? "drop-shadow(0 0 15px rgba(255, 255, 0, 0.6))" : "none",
                }}
              >
                {w.word}
              </span>
            );
          })}
        </div>
      </div>

      {/* Vignette */}
      <div style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(to bottom, transparent 70%, rgba(0,0,0,0.8) 100%)",
        pointerEvents: "none",
      }} />

      {/* Narration Audio */}
      <Audio src={staticFile("narration.mp3")} />
    </AbsoluteFill>
  );
};

export default ModernViralShort;
