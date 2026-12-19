import {
  CalculateMetadataFunction,
  Composition,
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Background } from "./Background";
import { Stickman } from "./Stickman";
import { ParticleSystem } from "./ParticleSystem";
import { ViralSubtitles } from "./ViralSubtitles";

type Props = {};

// Word-by-word subtitles with timing and emojis (Alex Hormozi style)
const SUBTITLE_WORDS: Array<{
  start: number;
  end: number;
  word: string;
  emoji: string;
}> = [
  { start: 0.0, end: 0.4, word: "A", emoji: "" },
  { start: 0.4, end: 0.8, word: "maioria", emoji: "" },
  { start: 0.8, end: 1.1, word: "das", emoji: "" },
  { start: 1.1, end: 1.5, word: "pessoas", emoji: "" },
  { start: 1.5, end: 2.0, word: "falha", emoji: "❌" },
  { start: 2.0, end: 2.4, word: "porque", emoji: "" },
  { start: 2.4, end: 2.8, word: "espera", emoji: "" },
  { start: 2.8, end: 3.3, word: "por", emoji: "" },
  { start: 3.3, end: 3.8, word: "um", emoji: "" },
  { start: 3.8, end: 4.3, word: "milagre", emoji: "✨" },
  { start: 4.3, end: 5.0, word: "Mas", emoji: "" },
  { start: 5.0, end: 5.3, word: "o", emoji: "" },
  { start: 5.3, end: 5.8, word: "sucesso", emoji: "📈" },
  { start: 5.8, end: 6.2, word: "real", emoji: "" },
  { start: 6.2, end: 7.0, word: "O", emoji: "" },
  { start: 7.0, end: 7.4, word: "sucesso", emoji: "" },
  { start: 7.4, end: 7.9, word: "é", emoji: "" },
  { start: 7.9, end: 8.5, word: "entediante", emoji: "💤" },
  { start: 8.5, end: 9.1, word: "Se", emoji: "" },
  { start: 9.1, end: 9.6, word: "melhorares", emoji: "" },
  { start: 9.6, end: 10.0, word: "apenas", emoji: "" },
  { start: 10.0, end: 10.3, word: "um", emoji: "" },
  { start: 10.3, end: 10.7, word: "por", emoji: "" },
  { start: 10.7, end: 11.1, word: "cento", emoji: "" },
  { start: 11.1, end: 11.5, word: "todos", emoji: "" },
  { start: 11.5, end: 12.0, word: "os", emoji: "" },
  { start: 12.0, end: 12.5, word: "dias", emoji: "📅" },
  { start: 12.5, end: 13.0, word: "em", emoji: "" },
  { start: 13.0, end: 13.5, word: "um", emoji: "" },
  { start: 13.5, end: 14.0, word: "ano", emoji: "" },
  { start: 14.0, end: 14.5, word: "serás", emoji: "" },
  { start: 14.5, end: 15.2, word: "trinta", emoji: "" },
  { start: 15.2, end: 15.7, word: "e", emoji: "" },
  { start: 15.7, end: 16.2, word: "sete", emoji: "" },
  { start: 16.2, end: 16.8, word: "vezes", emoji: "" },
  { start: 16.8, end: 17.5, word: "melhor", emoji: "🏆" },
  { start: 17.5, end: 18.0, word: "do", emoji: "" },
  { start: 18.0, end: 18.5, word: "que", emoji: "" },
  { start: 18.5, end: 19.0, word: "hoje", emoji: "🚀" },
  { start: 19.0, end: 19.5, word: "O", emoji: "" },
  { start: 19.5, end: 20.0, word: "problema", emoji: "" },
  { start: 20.0, end: 20.6, word: "Os", emoji: "" },
  { start: 20.6, end: 21.0, word: "teus", emoji: "" },
  { start: 21.0, end: 21.5, word: "amigos", emoji: "" },
  { start: 21.5, end: 22.0, word: "querem", emoji: "" },
  { start: 22.0, end: 22.5, word: "resultados", emoji: "" },
  { start: 22.5, end: 23.0, word: "imediatos", emoji: "⚡" },
  { start: 23.0, end: 23.5, word: "Tu", emoji: "👈" },
  { start: 23.5, end: 24.0, word: "Tu", emoji: "" },
  { start: 24.0, end: 24.5, word: "és", emoji: "" },
  { start: 24.5, end: 25.0, word: "diferente", emoji: "😎" },
  { start: 25.0, end: 25.5, word: "Tu", emoji: "" },
  { start: 25.5, end: 26.0, word: "vais", emoji: "" },
  { start: 26.0, end: 26.5, word: "ganhar", emoji: "" },
  { start: 26.5, end: 27.0, word: "o", emoji: "" },
  { start: 27.0, end: 27.5, word: "jogo", emoji: "🎮" },
  { start: 27.5, end: 28.0, word: "a", emoji: "" },
  { start: 28.0, end: 28.5, word: "longo", emoji: "" },
  { start: 28.5, end: 29.0, word: "prazo", emoji: "⏳" },
  { start: 29.0, end: 29.5, word: "mesmo", emoji: "" },
  { start: 29.5, end: 30.0, word: "que", emoji: "" },
  { start: 30.0, end: 30.5, word: "ninguém", emoji: "" },
  { start: 30.5, end: 31.0, word: "veja", emoji: "" },
  { start: 31.0, end: 31.5, word: "o", emoji: "" },
  { start: 31.5, end: 32.0, word: "teu", emoji: "" },
  { start: 32.0, end: 32.5, word: "progresso", emoji: "" },
  { start: 32.5, end: 33.0, word: "hoje", emoji: "🎯" },
];

const DURATION_IN_SECONDS = 33;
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

// Emotion states synchronized with the script
function getEmotionAtTime(t: number): "surpreso" | "evil" | "dollar_eyes" | "rico" | "normal" {
  if (t < 5) return "surpreso";
  if (t < 15) return "evil";
  if (t < 22) return "dollar_eyes";
  return "rico";
}

// Background types with transitions
const BACKGROUND_TYPES = ["vault", "wallstreet", "servers", "matrix"] as const;
type BackgroundType = (typeof BACKGROUND_TYPES)[number];

function getBackgroundAtTime(t: number): { current: BackgroundType; next: BackgroundType; progress: number } {
  const durationPerBackground = DURATION_IN_SECONDS / BACKGROUND_TYPES.length;
  const exactIndex = (t / DURATION_IN_SECONDS) * BACKGROUND_TYPES.length;
  const currentIndex = Math.floor(exactIndex) % BACKGROUND_TYPES.length;
  const nextIndex = (currentIndex + 1) % BACKGROUND_TYPES.length;
  const progress = exactIndex - Math.floor(exactIndex);

  // Transition only in the last 0.5 seconds of each segment
  const transitionStart = 1 - 0.5 / durationPerBackground;
  const transitionProgress = progress > transitionStart
    ? (progress - transitionStart) / (1 - transitionStart)
    : 0;

  return {
    current: BACKGROUND_TYPES[currentIndex],
    next: BACKGROUND_TYPES[nextIndex],
    progress: transitionProgress,
  };
}

export const MyComponent: React.FC<Props> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const emotion = getEmotionAtTime(t);
  const background = getBackgroundAtTime(t);

  return (
    <AbsoluteFill style={{ backgroundColor: "#141414" }}>
      <Background
        currentType={background.current}
        nextType={background.next}
        progress={background.progress}
      />
      <ParticleSystem emotion={emotion} time={t} />
      <Stickman emotion={emotion} frame={frame} fps={fps} />
      <ViralSubtitles words={SUBTITLE_WORDS} time={t} />
    </AbsoluteFill>
  );
};

export const MyComposition = () => {
  return (
    <Composition
      id="MyComp"
      component={MyComponent}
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
      <MyComposition />
    </>
  );
};