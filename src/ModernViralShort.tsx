import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, staticFile, Audio, interpolate } from "remotion";

const THEME = {
  bg: "#0b0f19",
  text: "#FFFFFF",
  highlight: "#FFD700",
};

interface WordBoundary {
  word: string;
  start: number;
  end: number;
}

// Word boundaries from edge-tts WordBoundary metadata (public/narration_words.json)
// These are synced with the narration.mp3 audio
const words: WordBoundary[] = [
  { word: "Em 1911", start: 0.75, end: 6.938 },
  { word: "Vincenzo", start: 8.0, end: 10.125 },
  { word: "Peruggia", start: 10.375, end: 12.5 },
  { word: "roubou", start: 12.625, end: 14.062 },
  { word: "a", start: 14.125, end: 14.25 },
  { word: "Mona", start: 14.375, end: 15.562 },
  { word: "Lisa", start: 15.812, end: 17.688 },
  { word: "A", start: 22.0, end: 22.438 },
  { word: "polícia", start: 22.688, end: 24.438 },
  { word: "recuperou-a", start: 24.562, end: 27.0 },
  { word: "e", start: 27.125, end: 27.312 },
  { word: "devolveu-a", start: 27.5, end: 29.562 },
  { word: "ao", start: 29.625, end: 30.0 },
  { word: "Louvre", start: 30.25, end: 32.0 }
];

// Total duration based on last word end time (32 seconds)
const totalDurationSeconds = words.length > 0 ? words[words.length - 1].end : 30;

// SFX files for scene transitions
const sfxFiles = {
  transition: "sfx/whoosh-transition.wav",
  short: "sfx/whoosh-short.wav",
  long: "sfx/whoosh-long.wav"
};

export const ModernViralShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Find the active word boundary for the current time
  const activeWord = words.find(w => currentTime >= w.start && currentTime < w.end) ||
    words[words.length - 1];

  const currentWordIndex = words.findIndex(w => w === activeWord);

  // Ken Burns zoom effect - suave zoom in/out estilo Ricks Clips
  // Duration matches the narration total (32s at +500% rate)
  const progress = currentTime / totalDurationSeconds;
  const zoom = interpolate(progress, [0, 1], [1, 1.15], { extrapolateRight: "clamp" });
  const offsetX = interpolate(progress, [0, 1], [-0.02, 0.02], { extrapolateRight: "clamp" });
  const offsetY = interpolate(progress, [0, 1], [-0.03, 0.03], { extrapolateRight: "clamp" });

  // Determine text color based on word content (Ricks Clips style)
  const wordLower = activeWord ? activeWord.word.toLowerCase() : "";
  let textColor = THEME.text;
  let highlightColor = THEME.highlight;

  // Semantic color coding similar to Ricks Clips / Hormozi style
  if (["mona", "lisa", "louvre", "peruggia", "roubou", "polícia", "recuperou", "devolveu"].some(kw => wordLower.includes(kw))) {
    textColor = "#FFD700"; // Gold for story keywords
    highlightColor = "#FFFFFF";
  } else if (["em", "a", "e", "ao"].some(kw => wordLower.includes(kw))) {
    textColor = "#CCCCCC"; // Dim for small words
    highlightColor = THEME.highlight;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bg, overflow: "hidden" }}>
      <Audio src={staticFile("narration.mp3")} />

      {/* Fundo escuro com vinheta estilo Ricks Clips */}
      <div style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(circle at 50% 20%, #1e293b 0%, #0b0f19 80%)",
        overflow: "hidden"
      }} />

      {/* Área central com imagem e zoom suave - estilo Ken Burns / Ricks Clips */}
      <div style={{
        position: "absolute",
        width: "100%",
        height: "100%",
        top: 0,
        left: 0,
        transform: `scale(${zoom}) translateX(${offsetX * 100}%) translateY(${offsetY * 100}%)`,
        overflow: "hidden"
      }}>
        {/* Imagem em ecrã inteiro - Leonardo da Vinci / Mona Lisa */}
        <img
          src={staticFile("images/leonardo-mona-lisa.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />

        {/* Legendas grandes e legíveis sincronizadas com a voz - estilo Ricks Clips */}
        <div style={{
          position: "absolute",
          bottom: "8%",
          left: "50%",
          transform: "translateX(-50%)",
          color: textColor,
          fontSize: 88,
          fontWeight: 900,
          textTransform: "uppercase",
          textAlign: "center",
          lineHeight: 1.15,
          textShadow: "0 8px 16px rgba(0,0,0,0.9), 0 0 60px rgba(0,0,0,0.8)",
          letterSpacing: "4px",
          maxWidth: "90%",
          width: "90%",
        }}>
          {activeWord ? activeWord.word : ""}
        </div>

        {/* Palavra em destaque maior no centro - estilo Ricks Clips "highlight" */}
        <div style={{
          position: "absolute",
          bottom: "25%",
          left: "50%",
          transform: "translateX(-50%)",
          color: highlightColor,
          fontSize: 144,
          fontWeight: 900,
          textTransform: "uppercase",
          textAlign: "center",
          lineHeight: 1.2,
          textShadow: "0 0 40px rgba(255, 215, 0, 0.8), 0 8px 16px rgba(0,0,0,0.9)",
          letterSpacing: "6px"
        }}>
          {activeWord ? activeWord.word : ""}
        </div>

        {/* Vinheta inferior */}
        <div style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "20%",
          background: "linear-gradient(to top, rgba(0,0,0,1) 0%, transparent 70%)",
          pointerEvents: "none"
        }} />

        {/* Globo de destaque central - estilo Ricks Clips */}
        <div style={{
          position: "absolute",
          width: "40%",
          height: "40%",
          top: "25%",
          left: "30%",
          border: "3px solid #FFD700",
          borderRadius: "25px",
          pointerEvents: "none",
          opacity: 0.15 + progress * 0.1,
          zIndex: 10,
        }} />
      </div>

      {/* Efeitos sonoros baixos em transições de palavra */}
      {currentWordIndex > 0 && currentWordIndex < words.length - 1 && (
        <Audio
          src={staticFile("sfx/whoosh-short.wav")}
          volume={0.1}
        />
      )}
    </AbsoluteFill>
  );
};

export default ModernViralShort;
