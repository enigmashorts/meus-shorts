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
  { "word": "Sabias", "start": 0.2, "end": 0.626 },
  { "word": "que", "start": 0.666, "end": 0.878 },
  { "word": "o", "start": 0.918, "end": 1.098 },
  { "word": "Pai", "start": 1.138, "end": 1.351 },
  { "word": "Natal", "start": 1.391, "end": 1.746 },
  { "word": "existiu", "start": 1.786, "end": 2.283 },
  { "word": "mesmo", "start": 2.323, "end": 2.677 },
  { "word": "mas", "start": 2.967, "end": 3.18 },
  { "word": "nunca", "start": 3.22, "end": 3.575 },
  { "word": "viveu", "start": 3.615, "end": 3.969 },
  { "word": "no", "start": 4.009, "end": 4.189 },
  { "word": "Polo", "start": 4.229, "end": 4.513 },
  { "word": "Norte", "start": 4.553, "end": 4.908 },
  { "word": "No", "start": 5.398, "end": 5.578 },
  { "word": "século", "start": 5.618, "end": 6.044 },
  { "word": "quarto", "start": 6.084, "end": 6.509 },
  { "word": "na", "start": 6.799, "end": 6.979 },
  { "word": "atual", "start": 7.019, "end": 7.374 },
  { "word": "Turquia", "start": 7.414, "end": 7.911 },
  { "word": "vivia", "start": 8.201, "end": 8.555 },
  { "word": "um", "start": 8.595, "end": 8.775 },
  { "word": "bispo", "start": 8.815, "end": 9.17 },
  { "word": "muito", "start": 9.21, "end": 9.565 },
  { "word": "generoso", "start": 9.605, "end": 10.172 },
  { "word": "chamado", "start": 10.212, "end": 10.709 },
  { "word": "São", "start": 10.749, "end": 10.962 },
  { "word": "Nicolau", "start": 11.002, "end": 11.498 },
  { "word": "Ele", "start": 11.988, "end": 12.201 },
  { "word": "ficou", "start": 12.241, "end": 12.596 },
  { "word": "famoso", "start": 12.636, "end": 13.061 },
  { "word": "por", "start": 13.101, "end": 13.314 },
  { "word": "ajudar", "start": 13.354, "end": 13.78 },
  { "word": "famílias", "start": 13.82, "end": 14.387 },
  { "word": "pobres", "start": 14.427, "end": 14.853 },
  { "word": "em", "start": 14.893, "end": 15.073 },
  { "word": "segredo", "start": 15.113, "end": 15.609 },
  { "word": "durante", "start": 15.649, "end": 16.146 },
  { "word": "a", "start": 16.186, "end": 16.366 },
  { "word": "calada", "start": 16.406, "end": 16.832 },
  { "word": "da", "start": 16.872, "end": 17.052 },
  { "word": "noite", "start": 17.092, "end": 17.446 },
  { "word": "A", "start": 17.936, "end": 18.116 },
  { "word": "lenda", "start": 18.156, "end": 18.511 },
  { "word": "conta", "start": 18.551, "end": 18.906 },
  { "word": "que", "start": 18.946, "end": 19.159 },
  { "word": "atirou", "start": 19.199, "end": 19.624 },
  { "word": "sacos", "start": 19.664, "end": 20.019 },
  { "word": "de", "start": 20.059, "end": 20.239 },
  { "word": "ouro", "start": 20.279, "end": 20.563 },
  { "word": "pela", "start": 20.603, "end": 20.886 },
  { "word": "chaminé", "start": 20.926, "end": 21.423 },
  { "word": "que", "start": 21.713, "end": 21.926 },
  { "word": "caíram", "start": 21.966, "end": 22.392 },
  { "word": "dentro", "start": 22.432, "end": 22.857 },
  { "word": "de", "start": 22.897, "end": 23.077 },
  { "word": "meias", "start": 23.117, "end": 23.472 },
  { "word": "a", "start": 23.512, "end": 23.692 },
  { "word": "secar", "start": 23.732, "end": 24.087 },
  { "word": "Séculos", "start": 24.577, "end": 25.073 },
  { "word": "depois", "start": 25.113, "end": 25.539 },
  { "word": "imigrantes", "start": 25.829, "end": 26.538 },
  { "word": "holandeses", "start": 26.578, "end": 27.288 },
  { "word": "levaram", "start": 27.328, "end": 27.824 },
  { "word": "esta", "start": 27.864, "end": 28.148 },
  { "word": "história", "start": 28.188, "end": 28.755 },
  { "word": "para", "start": 28.795, "end": 29.079 },
  { "word": "a", "start": 29.119, "end": 29.299 },
  { "word": "América", "start": 29.339, "end": 29.836 },
  { "word": "como", "start": 29.876, "end": 30.16 },
  { "word": "Sinterklaas", "start": 30.2, "end": 30.98 },
  { "word": "Nessa", "start": 31.47, "end": 31.825 },
  { "word": "altura", "start": 31.865, "end": 32.29 },
  { "word": "ele", "start": 32.58, "end": 32.793 },
  { "word": "ainda", "start": 32.833, "end": 33.188 },
  { "word": "era", "start": 33.228, "end": 33.441 },
  { "word": "desenhado", "start": 33.481, "end": 34.119 },
  { "word": "como", "start": 34.159, "end": 34.443 },
  { "word": "um", "start": 34.483, "end": 34.663 },
  { "word": "homem", "start": 34.703, "end": 35.058 },
  { "word": "magro", "start": 35.098, "end": 35.452 },
  { "word": "e", "start": 35.492, "end": 35.672 },
  { "word": "com", "start": 35.712, "end": 35.925 },
  { "word": "roupas", "start": 35.965, "end": 36.391 },
  { "word": "verdes", "start": 36.431, "end": 36.856 },
  { "word": "ou", "start": 36.896, "end": 37.076 },
  { "word": "castanhas", "start": 37.116, "end": 37.755 },
  { "word": "Foi", "start": 38.245, "end": 38.458 },
  { "word": "só", "start": 38.498, "end": 38.678 },
  { "word": "no", "start": 38.718, "end": 38.898 },
  { "word": "século", "start": 38.938, "end": 39.363 },
  { "word": "vinte", "start": 39.403, "end": 39.758 },
  { "word": "que", "start": 39.798, "end": 40.011 },
  { "word": "ilustrações", "start": 40.051, "end": 40.831 },
  { "word": "e", "start": 40.871, "end": 41.051 },
  { "word": "campanhas", "start": 41.091, "end": 41.73 },
  { "word": "publicitárias", "start": 41.77, "end": 42.692 },
  { "word": "popularizaram", "start": 42.732, "end": 43.654 },
  { "word": "o", "start": 43.694, "end": 43.874 },
  { "word": "velhinho", "start": 43.914, "end": 44.482 },
  { "word": "de", "start": 44.522, "end": 44.702 },
  { "word": "fato", "start": 44.742, "end": 45.025 },
  { "word": "vermelho", "start": 45.065, "end": 45.633 },
  { "word": "E", "start": 46.123, "end": 46.303 },
  { "word": "foi", "start": 46.343, "end": 46.556 },
  { "word": "assim", "start": 46.596, "end": 46.95 },
  { "word": "que", "start": 46.99, "end": 47.203 },
  { "word": "uma", "start": 47.243, "end": 47.456 },
  { "word": "lenda", "start": 47.496, "end": 47.851 },
  { "word": "antiga", "start": 47.891, "end": 48.316 },
  { "word": "se", "start": 48.356, "end": 48.536 },
  { "word": "transformou", "start": 48.576, "end": 49.357 },
  { "word": "no", "start": 49.397, "end": 49.577 },
  { "word": "Pai", "start": 49.617, "end": 49.829 },
  { "word": "Natal", "start": 49.869, "end": 50.224 },
  { "word": "que", "start": 50.264, "end": 50.477 },
  { "word": "conhecemos", "start": 50.517, "end": 51.226 },
  { "word": "hoje", "start": 51.266, "end": 51.55 },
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
// IMAGE SWITCHING: 8 images, cycle every 2.6s
// ==========================================
const IMAGE_DURATION = 2.6;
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
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Image cycling logic
  const activeImageIndex = Math.floor(currentTime / IMAGE_DURATION) % IMAGE_FILES.length;
  const segmentProgress = (currentTime % IMAGE_DURATION) / IMAGE_DURATION;

  // Ken Burns zoom & movement
  const zoom = interpolate(segmentProgress, [0, 1], [1, 1.05], { extrapolateRight: "clamp" });
  const rotation = interpolate(segmentProgress, [0, 1], [0, 0], { extrapolateRight: "clamp" });
  const translateX = interpolate(segmentProgress, [0, 1], [0, 0], { extrapolateRight: "clamp" });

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
        inset: "10% 0",
        width: "100%",
        height: "80%",
        overflow: "hidden",
        boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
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
