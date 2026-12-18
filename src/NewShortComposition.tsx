import {
  CalculateMetadataFunction,
  Composition,
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  Audio,
  staticFile,
} from "remotion";
import { Background } from "./Background";
import { Stickman } from "./Stickman";
import { ParticleSystem } from "./ParticleSystem";
import { ViralSubtitles } from "./ViralSubtitles";

type Props = {};

// ============================================================
// NEW VIRAL STORY: "O Segredo dos 5%" (The 5% Secret)
// Hook: Counter-intuitive truth about why most people stay average
// Duration: 55 seconds, 30fps, 1080x1920
// ============================================================

// Word-by-word subtitles with timing and emojis (Alex Hormozi style)
// Designed for 55 seconds with scene changes every ~3-4 seconds
const SUBTITLE_WORDS: Array<{
  start: number;
  end: number;
  word: string;
  emoji: string;
  scene: number; // Track scene for visual changes
}> = [
  // Scene 1: HOOK (0-4s) - The shocking stat
  { start: 0.0, end: 0.5, word: "Apenas", emoji: "", scene: 1 },
  { start: 0.5, end: 1.0, word: "5%", emoji: "📉", scene: 1 },
  { start: 1.0, end: 1.4, word: "das", emoji: "", scene: 1 },
  { start: 1.4, end: 1.8, word: "pessoas", emoji: "", scene: 1 },
  { start: 1.8, end: 2.3, word: "conseguem", emoji: "", scene: 1 },
  { start: 2.3, end: 2.8, word: "enriquecer", emoji: "💸", scene: 1 },
  { start: 2.8, end: 3.2, word: "O", emoji: "", scene: 1 },
  { start: 3.2, end: 3.7, word: "resto", emoji: "", scene: 1 },
  { start: 3.7, end: 4.2, word: "desiste", emoji: "🛑", scene: 1 },

  // Scene 2: THE WHY (4-8s) - Why people fail
  { start: 4.2, end: 4.6, word: "Porquê?", emoji: "❓", scene: 2 },
  { start: 4.6, end: 5.0, word: "Não", emoji: "", scene: 2 },
  { start: 5.0, end: 5.4, word: "é", emoji: "", scene: 2 },
  { start: 5.4, end: 5.8, word: "sorte", emoji: "🍀", scene: 2 },
  { start: 5.8, end: 6.2, word: "Nem", emoji: "", scene: 2 },
  { start: 6.2, end: 6.6, word: "inteligência", emoji: "🧠", scene: 2 },
  { start: 6.6, end: 7.1, word: "É", emoji: "", scene: 2 },
  { start: 7.1, end: 7.6, word: "o", emoji: "", scene: 2 },
  { start: 7.6, end: 8.2, word: "teu", emoji: "", scene: 2 },
  { start: 8.2, end: 8.7, word: "cérebro", emoji: "🧠", scene: 2 },

  // Scene 3: THE TRAP (8-12s) - The biological trap
  { start: 8.7, end: 9.1, word: "Ele", emoji: "", scene: 3 },
  { start: 9.1, end: 9.5, word: "quer", emoji: "", scene: 3 },
  { start: 9.5, end: 9.9, word: "segurança", emoji: "🛡️", scene: 3 },
  { start: 9.9, end: 10.4, word: "Não", emoji: "", scene: 3 },
  { start: 10.4, end: 10.8, word: "risco", emoji: "⚠️", scene: 3 },
  { start: 10.8, end: 11.2, word: "Por", emoji: "", scene: 3 },
  { start: 11.2, end: 11.6, word: "isso", emoji: "", scene: 3 },
  { start: 11.6, end: 12.1, word: "trabalhas", emoji: "", scene: 3 },
  { start: 12.1, end: 12.6, word: "grátis", emoji: "😰", scene: 3 },

  // Scene 4: THE SHIFT (12-16s) - The mindset shift
  { start: 12.6, end: 13.0, word: "Mas", emoji: "", scene: 4 },
  { start: 13.0, end: 13.4, word: "os", emoji: "", scene: 4 },
  { start: 13.4, end: 13.8, word: "5%", emoji: "⭐", scene: 4 },
  { start: 13.8, end: 14.3, word: "fazem", emoji: "", scene: 4 },
  { start: 14.3, end: 14.7, word: "o", emoji: "", scene: 4 },
  { start: 14.7, end: 15.2, word: "oposto", emoji: "🔄", scene: 4 },
  { start: 15.2, end: 15.7, word: "Eles", emoji: "", scene: 4 },
  { start: 15.7, end: 16.2, word: "pagam", emoji: "💰", scene: 4 },
  { start: 16.2, end: 16.6, word: "para", emoji: "", scene: 4 },
  { start: 16.6, end: 17.1, word: "aprender", emoji: "📚", scene: 4 },

  // Scene 5: THE ACTION (17-22s) - What to actually do
  { start: 17.1, end: 17.5, word: "Compra", emoji: "", scene: 5 },
  { start: 17.5, end: 18.0, word: "tempo", emoji: "⏰", scene: 5 },
  { start: 18.0, end: 18.4, word: "Não", emoji: "", scene: 5 },
  { start: 18.4, end: 18.8, word: "coisas", emoji: "🛍️", scene: 5 },
  { start: 18.8, end: 19.2, word: "Contrata", emoji: "", scene: 5 },
  { start: 19.2, end: 19.7, word: "mentores", emoji: "🎓", scene: 5 },
  { start: 19.7, end: 20.1, word: "Não", emoji: "", scene: 5 },
  { start: 20.1, end: 20.5, word: "amigos", emoji: "👥", scene: 5 },
  { start: 20.5, end: 21.0, word: "que", emoji: "", scene: 5 },
  { start: 21.0, end: 21.5, word: "te", emoji: "", scene: 5 },
  { start: 21.5, end: 22.0, word: "travam", emoji: "🛑", scene: 5 },

  // Scene 6: THE COMPOUND (22-28s) - Compound effect
  { start: 22.0, end: 22.4, word: "1%", emoji: "📈", scene: 6 },
  { start: 22.4, end: 22.8, word: "melhor", emoji: "", scene: 6 },
  { start: 22.8, end: 23.3, word: "por", emoji: "", scene: 6 },
  { start: 23.3, end: 23.7, word: "dia", emoji: "", scene: 6 },
  { start: 23.7, end: 24.2, word: "Em", emoji: "", scene: 6 },
  { start: 24.2, end: 24.6, word: "um", emoji: "", scene: 6 },
  { start: 24.6, end: 25.1, word: "ano", emoji: "", scene: 6 },
  { start: 25.1, end: 25.6, word: "És", emoji: "", scene: 6 },
  { start: 25.6, end: 26.1, word: "37x", emoji: "🚀", scene: 6 },
  { start: 26.1, end: 26.6, word: "melhor", emoji: "", scene: 6 },
  { start: 26.6, end: 27.1, word: "A", emoji: "", scene: 6 },
  { start: 27.1, end: 27.6, word: "matemática", emoji: "", scene: 6 },
  { start: 27.6, end: 28.1, word: "não", emoji: "", scene: 6 },
  { start: 28.1, end: 28.6, word: "mente", emoji: "🧮", scene: 6 },

  // Scene 7: THE REALITY (28-34s) - The lonely path
  { start: 28.6, end: 29.1, word: "Vai", emoji: "", scene: 7 },
  { start: 29.1, end: 29.5, word: "doer", emoji: "😣", scene: 7 },
  { start: 29.5, end: 30.0, word: "Vais", emoji: "", scene: 7 },
  { start: 30.0, end: 30.4, word: "estar", emoji: "", scene: 7 },
  { start: 30.4, end: 30.9, word: "sozinho", emoji: "🌑", scene: 7 },
  { start: 30.9, end: 31.3, word: "Vão", emoji: "", scene: 7 },
  { start: 31.3, end: 31.8, word: "rir", emoji: "😏", scene: 7 },
  { start: 31.8, end: 32.2, word: "Mas", emoji: "", scene: 7 },
  { start: 32.2, end: 32.7, word: "no", emoji: "", scene: 7 },
  { start: 32.7, end: 33.2, word: "final", emoji: "", scene: 7 },
  { start: 33.2, end: 33.7, word: "Tu", emoji: "", scene: 7 },
  { start: 33.7, end: 34.2, word: "vences", emoji: "🏆", scene: 7 },

  // Scene 8: THE SECRET (34-40s) - The real secret
  { start: 34.2, end: 34.7, word: "O", emoji: "", scene: 8 },
  { start: 34.7, end: 35.1, word: "segredo", emoji: "🤫", scene: 8 },
  { start: 35.1, end: 35.6, word: "Não", emoji: "", scene: 8 },
  { start: 35.6, end: 36.0, word: "é", emoji: "", scene: 8 },
  { start: 36.0, end: 36.4, word: "trabalhar", emoji: "", scene: 8 },
  { start: 36.4, end: 36.9, word: "duro", emoji: "💪", scene: 8 },
  { start: 36.9, end: 37.3, word: "É", emoji: "", scene: 8 },
  { start: 37.3, end: 37.8, word: "trabalhar", emoji: "", scene: 8 },
  { start: 37.8, end: 38.2, word: "diferente", emoji: "🎯", scene: 8 },
  { start: 38.2, end: 38.7, word: "Enquanto", emoji: "", scene: 8 },
  { start: 38.7, end: 39.2, word: "eles", emoji: "", scene: 8 },
  { start: 39.2, end: 39.7, word: "dormem", emoji: "😴", scene: 8 },

  // Scene 9: CALL TO ACTION (40-46s)
  { start: 39.7, end: 40.2, word: "Tu", emoji: "", scene: 9 },
  { start: 40.2, end: 40.6, word: "construis", emoji: "🏗️", scene: 9 },
  { start: 40.6, end: 41.1, word: "O", emoji: "", scene: 9 },
  { start: 41.1, end: 41.5, word: "futuro", emoji: "🔮", scene: 9 },
  { start: 41.5, end: 42.0, word: "Que", emoji: "", scene: 9 },
  { start: 42.0, end: 42.4, word: "lado", emoji: "", scene: 9 },
  { start: 42.4, end: 42.9, word: "escolhes", emoji: "", scene: 9 },
  { start: 42.9, end: 43.4, word: "Hoje", emoji: "", scene: 9 },
  { start: 43.4, end: 43.9, word: "Decide", emoji: "", scene: 9 },
  { start: 43.9, end: 44.4, word: "o", emoji: "", scene: 9 },
  { start: 44.4, end: 44.9, word: "teu", emoji: "", scene: 9 },
  { start: 44.9, end: 45.4, word: "1%", emoji: "📈", scene: 9 },

  // Scene 10: ENDING (46-55s) - Final punch
  { start: 45.4, end: 45.9, word: "Os", emoji: "", scene: 10 },
  { start: 45.9, end: 46.3, word: "5%", emoji: "⭐", scene: 10 },
  { start: 46.3, end: 46.8, word: "esperam", emoji: "", scene: 10 },
  { start: 46.8, end: 47.2, word: "por", emoji: "", scene: 10 },
  { start: 47.2, end: 47.7, word: "ti", emoji: "👇", scene: 10 },
];

const DURATION_IN_SECONDS = 55;
const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

const calculateMetadata: CalculateMetadataFunction<Props> = () => {
  return {
    durationInFrames: DURATION_IN_SECONDS * FPS,
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
  };
};

// ============================================================
// EMOTION STATE MACHINE - Synced with scenes for maximum impact
// ============================================================
function getEmotionAtTime(t: number): "surpreso" | "evil" | "dollar_eyes" | "rico" | "normal" | "triste" {
  // Scene 1 (0-4s): SHOCK - Surprise at the stat
  if (t < 4) return "surpreso";
  // Scene 2 (4-8s): EVIL - The brain's dark design
  if (t < 8) return "evil";
  // Scene 3 (8-12s): TRISTE - The trap realization
  if (t < 12) return "triste";
  // Scene 4 (12-17s): DOLLAR_EYES - The 5% revelation
  if (t < 17) return "dollar_eyes";
  // Scene 5 (17-22s): RICO - Smart actions
  if (t < 22) return "rico";
  // Scene 6 (22-28s): DOLLAR_EYES - Compound math
  if (t < 28) return "dollar_eyes";
  // Scene 7 (28-34s): TRISTE -> RICO - Lonely path to victory
  if (t < 32) return "triste";
  if (t < 34) return "rico";
  // Scene 8 (34-40s): EVIL -> RICO - The real secret
  if (t < 37) return "evil";
  if (t < 40) return "rico";
  // Scene 9 (40-46s): DOLLAR_EYES - Building future
  if (t < 46) return "dollar_eyes";
  // Scene 10 (46-55s): RICO - Victory
  return "rico";
}

// ============================================================
// BACKGROUND STATE MACHINE - Scene-synchronized with crossfades
// ============================================================
const BACKGROUND_TYPES = ["vault", "wallstreet", "servers", "matrix"] as const;
type BackgroundType = (typeof BACKGROUND_TYPES)[number];

// Map scenes to background types for thematic consistency
function getBackgroundAtTime(t: number): { current: BackgroundType; next: BackgroundType; progress: number } {
  const exactIndex = (t / DURATION_IN_SECONDS) * BACKGROUND_TYPES.length;
  const currentIndex = Math.floor(exactIndex) % BACKGROUND_TYPES.length;
  const nextIndex = (currentIndex + 1) % BACKGROUND_TYPES.length;
  const progress = exactIndex - Math.floor(exactIndex);

  // Transition only in the last portion of each segment
  const transitionStart = 1 - 0.5 / (DURATION_IN_SECONDS / BACKGROUND_TYPES.length);
  const transitionProgress = progress > transitionStart
    ? (progress - transitionStart) / (1 - transitionStart)
    : 0;

  return {
    current: BACKGROUND_TYPES[currentIndex],
    next: BACKGROUND_TYPES[nextIndex],
    progress: transitionProgress,
  };
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export const NewShortComponent: React.FC<Props> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const emotion = getEmotionAtTime(t);
  const background = getBackgroundAtTime(t);

  return (
    <AbsoluteFill style={{ backgroundColor: "#141414" }}>
      {/* Background with crossfade transitions */}
      <Background
        currentType={background.current}
        nextType={background.next}
        progress={background.progress}
      />

      {/* Particle system - emotion driven */}
      <ParticleSystem emotion={emotion} time={t} />

      {/* Animated stickman - center stage */}
      <Stickman emotion={emotion} frame={frame} fps={fps} />

      {/* Viral subtitles - word by word */}
      <ViralSubtitles words={SUBTITLE_WORDS} time={t} />

      {/* Audio narration - generated via edge-tts */}
      <Audio
        src={staticFile("narration_new_short.mp3")}
        startFrom={0}
        endAt={DURATION_IN_SECONDS}
      />
    </AbsoluteFill>
  );
};

export const NewShortComposition = () => {
  return (
    <Composition
      id="NewShortComp"
      component={NewShortComponent}
      durationInFrames={DURATION_IN_SECONDS * FPS}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      calculateMetadata={calculateMetadata}
    />
  );
};

export const Root: React.FC = () => {
  return (
    <>
      <NewShortComposition />
    </>
  );
};