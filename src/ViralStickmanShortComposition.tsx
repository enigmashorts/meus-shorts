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
// VIRAL STICKMAN SHORT RECREATION
// Based on: "Shorts de Stickman Virais com IA GRÁTIS (SEM Claude)"
// Channel: Hendrick brayan
// Recreated as a viral stickman-style short
// Duration: ~90 seconds, 30fps, 1080x1920
// ============================================================

const SUBTITLE_WORDS: Array<{
  start: number;
  end: number;
  word: string;
  emoji: string;
  scene: number;
}> = [
  // Scene 1: HOOK (0-7s)
  { start: 0.0, end: 0.6, word: "Esses", emoji: "", scene: 1 },
  { start: 0.6, end: 1.0, word: "shorts", emoji: "", scene: 1 },
  { start: 1.0, end: 1.5, word: "animados", emoji: "", scene: 1 },
  { start: 1.5, end: 1.8, word: "de", emoji: "", scene: 1 },
  { start: 1.8, end: 2.2, word: "Stickman", emoji: "🧍", scene: 1 },
  { start: 2.2, end: 2.6, word: "estão", emoji: "", scene: 1 },
  { start: 2.6, end: 3.3, word: "dominando", emoji: "🚀", scene: 1 },
  { start: 3.3, end: 3.7, word: "o", emoji: "", scene: 1 },
  { start: 3.7, end: 4.2, word: "YouTube", emoji: "📺", scene: 1 },
  { start: 4.2, end: 4.8, word: "agora", emoji: "", scene: 1 },
  { start: 4.8, end: 5.3, word: "Faceless", emoji: "🤖", scene: 1 },
  { start: 5.3, end: 5.8, word: "AI", emoji: "", scene: 1 },
  { start: 5.8, end: 6.3, word: "puxando", emoji: "", scene: 1 },
  { start: 6.3, end: 6.8, word: "milhões", emoji: "💰", scene: 1 },
  { start: 6.8, end: 7.3, word: "de", emoji: "", scene: 1 },
  { start: 7.3, end: 7.8, word: "views", emoji: "👁️", scene: 1 },

  // Scene 2: INTRO (7-11s)
  { start: 7.8, end: 8.2, word: "Aqui", emoji: "", scene: 2 },
  { start: 8.2, end: 8.6, word: "é", emoji: "", scene: 2 },
  { start: 8.6, end: 8.9, word: "o", emoji: "", scene: 2 },
  { start: 8.9, end: 9.3, word: "Hendrick", emoji: "👋", scene: 2 },
  { start: 9.3, end: 9.7, word: "seja", emoji: "", scene: 2 },
  { start: 9.7, end: 10.2, word: "bem-vindo", emoji: "🎬", scene: 2 },

  // Scene 3: PROBLEM (10-22s)
  { start: 10.2, end: 10.6, word: "Todo", emoji: "", scene: 3 },
  { start: 10.6, end: 11.0, word: "mundo", emoji: "", scene: 3 },
  { start: 11.0, end: 11.4, word: "te", emoji: "", scene: 3 },
  { start: 11.4, end: 11.8, word: "manda", emoji: "", scene: 3 },
  { start: 11.8, end: 12.2, word: "usar", emoji: "", scene: 3 },
  { start: 12.2, end: 12.7, word: "Blender", emoji: "🧊", scene: 3 },
  { start: 12.7, end: 13.1, word: "Cloud", emoji: "", scene: 3 },
  { start: 13.1, end: 13.5, word: "Code", emoji: "", scene: 3 },
  { start: 13.5, end: 13.9, word: "ou", emoji: "", scene: 3 },
  { start: 13.9, end: 14.3, word: "Cloud", emoji: "", scene: 3 },
  { start: 14.3, end: 14.7, word: "AI", emoji: "", scene: 3 },
  { start: 14.7, end: 15.2, word: "principalmente", emoji: "", scene: 3 },
  { start: 15.2, end: 15.6, word: "o", emoji: "", scene: 3 },
  { start: 15.6, end: 16.0, word: "Cloud", emoji: "", scene: 3 },
  { start: 16.0, end: 16.5, word: "O", emoji: "", scene: 3 },
  { start: 16.5, end: 16.9, word: "plano", emoji: "", scene: 3 },
  { start: 16.9, end: 17.3, word: "pago", emoji: "💸", scene: 3 },
  { start: 17.3, end: 17.7, word: "é", emoji: "", scene: 3 },
  { start: 17.7, end: 18.2, word: "caro", emoji: "😰", scene: 3 },
  { start: 18.2, end: 18.6, word: "e", emoji: "", scene: 3 },
  { start: 18.6, end: 19.0, word: "o", emoji: "", scene: 3 },
  { start: 19.0, end: 19.4, word: "grátis", emoji: "", scene: 3 },
  { start: 19.4, end: 19.8, word: "é", emoji: "", scene: 3 },
  { start: 19.8, end: 20.3, word: "restritivo", emoji: "🔒", scene: 3 },
  { start: 20.3, end: 20.8, word: "demais", emoji: "", scene: 3 },

  // Scene 4: SOLUTION (20-28s)
  { start: 20.8, end: 21.2, word: "É", emoji: "", scene: 4 },
  { start: 21.2, end: 21.6, word: "por", emoji: "", scene: 4 },
  { start: 21.6, end: 22.0, word: "isso", emoji: "", scene: 4 },
  { start: 22.0, end: 22.4, word: "que", emoji: "", scene: 4 },
  { start: 22.4, end: 22.8, word: "hoje", emoji: "", scene: 4 },
  { start: 22.8, end: 23.2, word: "eu", emoji: "", scene: 4 },
  { start: 23.2, end: 23.6, word: "vou", emoji: "", scene: 4 },
  { start: 23.6, end: 24.0, word: "te", emoji: "", scene: 4 },
  { start: 24.0, end: 24.4, word: "mostrar", emoji: "", scene: 4 },
  { start: 24.4, end: 24.8, word: "como", emoji: "", scene: 4 },
  { start: 24.8, end: 25.2, word: "fazer", emoji: "", scene: 4 },
  { start: 25.2, end: 25.6, word: "isso", emoji: "", scene: 4 },
  { start: 25.6, end: 26.0, word: "usando", emoji: "", scene: 4 },
  { start: 26.0, end: 26.4, word: "o", emoji: "", scene: 4 },
  { start: 26.4, end: 27.0, word: "Gemini", emoji: "💎", scene: 4 },
  { start: 27.0, end: 27.5, word: "ninguém", emoji: "", scene: 4 },
  { start: 27.5, end: 28.0, word: "mais", emoji: "", scene: 4 },
  { start: 28.0, end: 28.4, word: "tá", emoji: "", scene: 4 },
  { start: 28.4, end: 28.9, word: "ensinando", emoji: "📚", scene: 4 },

  // Scene 5: GEMINI (28-37s)
  { start: 28.9, end: 29.3, word: "O", emoji: "", scene: 5 },
  { start: 29.3, end: 29.7, word: "Google", emoji: "", scene: 5 },
  { start: 29.7, end: 30.1, word: "lançou", emoji: "", scene: 5 },
  { start: 30.1, end: 30.5, word: "um", emoji: "", scene: 5 },
  { start: 30.5, end: 30.9, word: "modelo", emoji: "", scene: 5 },
  { start: 30.9, end: 31.3, word: "novo", emoji: "", scene: 5 },
  { start: 31.3, end: 31.8, word: "o", emoji: "", scene: 5 },
  { start: 31.8, end: 32.3, word: "Gemini", emoji: "💎", scene: 5 },
  { start: 32.3, end: 32.8, word: "3", emoji: "", scene: 5 },
  { start: 32.8, end: 33.3, word: "Neon", emoji: "✨", scene: 5 },
  { start: 33.3, end: 33.7, word: "e", emoji: "", scene: 5 },
  { start: 33.7, end: 34.1, word: "esse", emoji: "", scene: 5 },
  { start: 34.1, end: 34.5, word: "vídeo", emoji: "🎬", scene: 5 },
  { start: 34.5, end: 34.9, word: "que", emoji: "", scene: 5 },
  { start: 34.9, end: 35.3, word: "você", emoji: "", scene: 5 },
  { start: 35.3, end: 35.7, word: "tá", emoji: "", scene: 5 },
  { start: 35.7, end: 36.1, word: "vendo", emoji: "", scene: 5 },
  { start: 36.1, end: 36.5, word: "agora", emoji: "", scene: 5 },
  { start: 36.5, end: 36.9, word: "foi", emoji: "", scene: 5 },
  { start: 36.9, end: 37.3, word: "criado", emoji: "", scene: 5 },
  { start: 37.3, end: 37.7, word: "com", emoji: "", scene: 5 },
  { start: 37.7, end: 38.1, word: "o", emoji: "", scene: 5 },
  { start: 38.1, end: 38.5, word: "Gemini", emoji: "💎", scene: 5 },
  { start: 38.5, end: 39.0, word: "zero", emoji: "", scene: 5 },
  { start: 39.0, end: 39.5, word: "Cloud", emoji: "🚫", scene: 5 },
  { start: 39.5, end: 40.0, word: "usado", emoji: "", scene: 5 },

  // Scene 6: STEP 1 - SKILL (40-47s)
  { start: 40.0, end: 40.4, word: "Passo", emoji: "", scene: 6 },
  { start: 40.4, end: 40.8, word: "um", emoji: "1️⃣", scene: 6 },
  { start: 40.8, end: 41.2, word: "abre", emoji: "", scene: 6 },
  { start: 41.2, end: 41.6, word: "a", emoji: "", scene: 6 },
  { start: 41.6, end: 42.0, word: "Skill", emoji: "", scene: 6 },
  { start: 42.0, end: 42.5, word: "Stickman", emoji: "🧍", scene: 6 },
  { start: 42.5, end: 43.0, word: "Video", emoji: "", scene: 6 },
  { start: 43.0, end: 43.5, word: "Director", emoji: "🎬", scene: 6 },
  { start: 43.5, end: 44.0, word: "ela", emoji: "", scene: 6 },
  { start: 44.0, end: 44.4, word: "inclui", emoji: "", scene: 6 },
  { start: 44.4, end: 44.8, word: "o", emoji: "", scene: 6 },
  { start: 44.8, end: 45.2, word: "AI", emoji: "", scene: 6 },
  { start: 45.2, end: 45.6, word: "Master", emoji: "", scene: 6 },
  { start: 45.6, end: 46.0, word: "Playbook", emoji: "📖", scene: 6 },
  { start: 46.0, end: 46.4, word: "V2", emoji: "", scene: 6 },
  { start: 46.4, end: 47.0, word: "link", emoji: "🔗", scene: 6 },
  { start: 47.0, end: 47.5, word: "na", emoji: "", scene: 6 },
  { start: 47.5, end: 48.0, word: "descrição", emoji: "", scene: 6 },

  // Scene 7: STEP 2 - GEMINI CONFIG (48-59s)
  { start: 48.0, end: 48.4, word: "Passo", emoji: "", scene: 7 },
  { start: 48.4, end: 48.8, word: "dois", emoji: "2️⃣", scene: 7 },
  { start: 48.8, end: 49.2, word: "configura", emoji: "", scene: 7 },
  { start: 49.2, end: 49.6, word: "o", emoji: "", scene: 7 },
  { start: 49.6, end: 50.0, word: "fluxo", emoji: "", scene: 7 },
  { start: 50.0, end: 50.4, word: "no", emoji: "", scene: 7 },
  { start: 50.4, end: 50.8, word: "Gemini", emoji: "💎", scene: 7 },
  { start: 50.8, end: 51.2, word: "e", emoji: "", scene: 7 },
  { start: 51.2, end: 51.6, word: "gera", emoji: "", scene: 7 },
  { start: 51.6, end: 52.0, word: "as", emoji: "", scene: 7 },
  { start: 52.0, end: 52.4, word: "ideias", emoji: "💡", scene: 7 },
  { start: 52.4, end: 52.8, word: "de", emoji: "", scene: 7 },
  { start: 52.8, end: 53.2, word: "história", emoji: "", scene: 7 },
  { start: 53.2, end: 53.6, word: "troca", emoji: "", scene: 7 },
  { start: 53.6, end: 54.0, word: "para", emoji: "", scene: 7 },
  { start: 54.0, end: 54.4, word: "Task", emoji: "", scene: 7 },
  { start: 54.4, end: 54.8, word: "clica", emoji: "", scene: 7 },
  { start: 54.8, end: 55.2, word: "no", emoji: "", scene: 7 },
  { start: 55.2, end: 55.6, word: "4", emoji: "", scene: 7 },
  { start: 55.6, end: 56.0, word: "Neon", emoji: "✨", scene: 7 },
  { start: 56.0, end: 56.4, word: "modelo", emoji: "", scene: 7 },
  { start: 56.4, end: 56.8, word: "mais", emoji: "", scene: 7 },
  { start: 56.8, end: 57.2, word: "poderoso", emoji: "💪", scene: 7 },
  { start: 57.2, end: 57.6, word: "sobe", emoji: "", scene: 7 },
  { start: 57.6, end: 58.0, word: "os", emoji: "", scene: 7 },
  { start: 58.0, end: 58.4, word: "dois", emoji: "", scene: 7 },
  { start: 58.4, end: 58.8, word: "arquivos", emoji: "📁", scene: 7 },
  { start: 58.8, end: 59.3, word: "Playbook", emoji: "", scene: 7 },
  { start: 59.3, end: 59.8, word: "e", emoji: "", scene: 7 },
  { start: 59.8, end: 60.3, word: "Skill", emoji: "", scene: 7 },

  // Scene 8: STEP 3 - SCRIPT (60-68s)
  { start: 60.3, end: 60.7, word: "Passo", emoji: "", scene: 8 },
  { start: 60.7, end: 61.1, word: "três", emoji: "3️⃣", scene: 8 },
  { start: 61.1, end: 61.5, word: "gera", emoji: "", scene: 8 },
  { start: 61.5, end: 61.9, word: "o", emoji: "", scene: 8 },
  { start: 61.9, end: 62.3, word: "roteiro", emoji: "📝", scene: 8 },
  { start: 62.3, end: 62.7, word: "da", emoji: "", scene: 8 },
  { start: 62.7, end: 63.1, word: "narração", emoji: "🎙️", scene: 8 },
  { start: 63.1, end: 63.5, word: "a", emoji: "", scene: 8 },
  { start: 63.5, end: 63.9, word: "partir", emoji: "", scene: 8 },
  { start: 63.9, end: 64.3, word: "do", emoji: "", scene: 8 },
  { start: 64.3, end: 64.7, word: "tema", emoji: "", scene: 8 },
  { start: 64.7, end: 65.1, word: "escolhido", emoji: "", scene: 8 },
  { start: 65.1, end: 65.5, word: "o", emoji: "", scene: 8 },
  { start: 65.5, end: 65.9, word: "Gemini", emoji: "💎", scene: 8 },
  { start: 65.9, end: 66.3, word: "recomenda", emoji: "", scene: 8 },
  { start: 66.3, end: 66.7, word: "a", emoji: "", scene: 8 },
  { start: 66.7, end: 67.1, word: "melhor", emoji: "⭐", scene: 8 },
  { start: 67.1, end: 67.5, word: "ideia", emoji: "", scene: 8 },
  { start: 67.5, end: 68.0, word: "viral", emoji: "🔥", scene: 8 },

  // Scene 9: STEP 4 - AUDIO (68-76s)
  { start: 68.0, end: 68.4, word: "Passo", emoji: "", scene: 9 },
  { start: 68.4, end: 68.8, word: "quatro", emoji: "4️⃣", scene: 9 },
  { start: 68.8, end: 69.2, word: "gera", emoji: "", scene: 9 },
  { start: 69.2, end: 69.6, word: "o", emoji: "", scene: 9 },
  { start: 69.6, end: 70.0, word: "áudio", emoji: "🎧", scene: 9 },
  { start: 70.0, end: 70.4, word: "no", emoji: "", scene: 9 },
  { start: 70.4, end: 70.8, word: "Eleven", emoji: "", scene: 9 },
  { start: 70.8, end: 71.2, word: "Labs", emoji: "🔬", scene: 9 },
  { start: 71.2, end: 71.6, word: "a", emoji: "", scene: 9 },
  { start: 71.6, end: 72.0, word: "partir", emoji: "", scene: 9 },
  { start: 72.0, end: 72.4, word: "do", emoji: "", scene: 9 },
  { start: 72.4, end: 72.8, word: "roteiro", emoji: "📝", scene: 9 },
  { start: 72.8, end: 73.2, word: "cola", emoji: "", scene: 9 },
  { start: 73.2, end: 73.6, word: "o", emoji: "", scene: 9 },
  { start: 73.6, end: 74.0, word: "texto", emoji: "", scene: 9 },
  { start: 74.0, end: 74.4, word: "escolhe", emoji: "", scene: 9 },
  { start: 74.4, end: 74.8, word: "a", emoji: "", scene: 9 },
  { start: 74.8, end: 75.2, word: "voz", emoji: "🎤", scene: 9 },
  { start: 75.2, end: 75.6, word: "favorita", emoji: "", scene: 9 },
  { start: 75.6, end: 76.0, word: "baixa", emoji: "⬇️", scene: 9 },
  { start: 76.0, end: 76.5, word: "a", emoji: "", scene: 9 },
  { start: 76.5, end: 77.0, word: "melhor", emoji: "⭐", scene: 9 },

  // Scene 10: STEP 5 - RENDER + THUNDER (77-88s)
  { start: 77.0, end: 77.4, word: "Passo", emoji: "", scene: 10 },
  { start: 77.4, end: 77.8, word: "cinco", emoji: "5️⃣", scene: 10 },
  { start: 77.8, end: 78.2, word: "renderiza", emoji: "", scene: 10 },
  { start: 78.2, end: 78.6, word: "o", emoji: "", scene: 10 },
  { start: 78.6, end: 79.0, word: "vídeo", emoji: "🎬", scene: 10 },
  { start: 79.0, end: 79.4, word: "final", emoji: "", scene: 10 },
  { start: 79.4, end: 79.8, word: "sobe", emoji: "", scene: 10 },
  { start: 79.8, end: 80.2, word: "o", emoji: "", scene: 10 },
  { start: 80.2, end: 80.6, word: "áudio", emoji: "🎧", scene: 10 },
  { start: 80.6, end: 81.0, word: "o", emoji: "", scene: 10 },
  { start: 81.0, end: 81.4, word: "tri", emoji: "", scene: 10 },
  { start: 81.4, end: 81.8, word: "mod", emoji: "", scene: 10 },
  { start: 81.8, end: 82.2, word: "e", emoji: "", scene: 10 },
  { start: 82.2, end: 82.6, word: "o", emoji: "", scene: 10 },
  { start: 82.6, end: 83.0, word: "ti", emoji: "", scene: 10 },
  { start: 83.0, end: 83.4, word: "ts", emoji: "", scene: 10 },
  { start: 83.4, end: 83.8, word: "depois", emoji: "", scene: 10 },
  { start: 83.8, end: 84.2, word: "de", emoji: "", scene: 10 },
  { start: 84.2, end: 84.6, word: "uma", emoji: "", scene: 10 },
  { start: 84.6, end: 85.0, word: "hora", emoji: "⏳", scene: 10 },
  { start: 85.0, end: 85.4, word: "e", emoji: "", scene: 10 },
  { start: 85.4, end: 85.8, word: "meia", emoji: "", scene: 10 },
  { start: 85.8, end: 86.2, word: "você", emoji: "", scene: 10 },
  { start: 86.2, end: 86.6, word: "recebe", emoji: "", scene: 10 },
  { start: 86.6, end: 87.0, word: "o", emoji: "", scene: 10 },
  { start: 87.0, end: 87.4, word: "vídeo", emoji: "🎬", scene: 10 },
  { start: 87.4, end: 87.8, word: "final", emoji: "", scene: 10 },
  { start: 87.8, end: 88.2, word: "ou", emoji: "", scene: 10 },
  { start: 88.2, end: 88.6, word: "use", emoji: "", scene: 10 },
  { start: 88.6, end: 89.0, word: "o", emoji: "", scene: 10 },
  { start: 89.0, end: 89.4, word: "Thunder", emoji: "⚡", scene: 10 },
  { start: 89.4, end: 89.8, word: "atalho", emoji: "🚀", scene: 10 },
  { start: 89.8, end: 90.2, word: "grátis", emoji: "🆓", scene: 10 },

  // Scene 11: CTA (90-95s)
  { start: 90.2, end: 90.6, word: "Se", emoji: "", scene: 11 },
  { start: 90.6, end: 91.0, word: "esse", emoji: "", scene: 11 },
  { start: 91.0, end: 91.4, word: "vídeo", emoji: "", scene: 11 },
  { start: 91.4, end: 91.8, word: "te", emoji: "", scene: 11 },
  { start: 91.8, end: 92.2, word: "ajudou", emoji: "", scene: 11 },
  { start: 92.2, end: 92.6, word: "se", emoji: "", scene: 11 },
  { start: 92.6, end: 93.0, word: "inscreve", emoji: "🔔", scene: 11 },
  { start: 93.0, end: 93.4, word: "e", emoji: "", scene: 11 },
  { start: 93.4, end: 93.8, word: "ativa", emoji: "", scene: 11 },
  { start: 93.8, end: 94.2, word: "o", emoji: "", scene: 11 },
  { start: 94.2, end: 94.6, word: "sininho", emoji: "🔔", scene: 11 },
  { start: 94.6, end: 95.0, word: "próximo", emoji: "➡️", scene: 11 },
  { start: 95.0, end: 95.4, word: "vem", emoji: "", scene: 11 },
  { start: 95.4, end: 95.8, word: "com", emoji: "", scene: 11 },
  { start: 95.8, end: 96.2, word: "mais", emoji: "", scene: 11 },
  { start: 96.2, end: 96.6, word: "uma", emoji: "", scene: 11 },
  { start: 96.6, end: 97.0, word: "skill", emoji: "🎁", scene: 11 },
  { start: 97.0, end: 97.5, word: "grátis", emoji: "🆓", scene: 11 },
];

const DURATION_IN_SECONDS = 97.5;
const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

const calculateMetadata: CalculateMetadataFunction<Props> = () => {
  return {
    durationInFrames: Math.ceil(DURATION_IN_SECONDS * FPS),
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
  };
};

function getEmotionAtTime(t: number): "surpreso" | "evil" | "dollar_eyes" | "rico" | "normal" | "triste" {
  if (t < 7) return "surpreso";
  if (t < 10) return "rico";
  if (t < 21) return "triste";
  if (t < 29) return "rico";
  if (t < 40) return "dollar_eyes";
  if (t < 48) return "rico";
  if (t < 60) return "dollar_eyes";
  if (t < 68) return "rico";
  if (t < 77) return "dollar_eyes";
  if (t < 90) return "rico";
  return "rico";
}

const BACKGROUND_TYPES = ["vault", "wallstreet", "servers", "matrix"] as const;
type BackgroundType = (typeof BACKGROUND_TYPES)[number];

function getBackgroundAtTime(t: number): { current: BackgroundType; next: BackgroundType; progress: number } {
  const exactIndex = (t / DURATION_IN_SECONDS) * BACKGROUND_TYPES.length;
  const currentIndex = Math.floor(exactIndex) % BACKGROUND_TYPES.length;
  const nextIndex = (currentIndex + 1) % BACKGROUND_TYPES.length;
  const progress = exactIndex - Math.floor(exactIndex);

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

export const ViralStickmanShortComponent: React.FC<Props> = () => {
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
      <Audio
        src={staticFile("narration_viral_short.mp3")}
        startFrom={0}
        endAt={DURATION_IN_SECONDS}
      />
    </AbsoluteFill>
  );
};

export const ViralStickmanShortComposition = () => {
  return (
    <Composition
      id="ViralStickmanShortComp"
      component={ViralStickmanShortComponent}
      durationInFrames={Math.ceil(DURATION_IN_SECONDS * FPS)}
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
      <ViralStickmanShortComposition />
    </>
  );
};
