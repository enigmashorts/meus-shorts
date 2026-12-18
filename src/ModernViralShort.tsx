import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, staticFile, Audio, interpolate } from "remotion";

// Estilo "Hormozi" Moderno
const THEME = {
  bg: "#050505",
  text: "#FFFFFF",
  highlight: "#FFD700", // Gold
  accent: "#00FF66",    // Neon Green
};

// Exemplo de dados (na versão final, isto viria do teu sistema de transcrição)
const words = [
  { text: "ESTE", start: 0, end: 15 },
  { text: "ESTILO", start: 15, end: 30, color: THEME.accent },
  { text: "É O QUE", start: 30, end: 45 },
  { text: "DOMINA", start: 45, end: 60, color: THEME.highlight },
  { text: "O YOUTUBE!", start: 60, end: 90 },
];

export const ModernViralShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Zoom de câmara cinematográfico (lento)
  const cameraScale = interpolate(frame, [0, 3834], [1, 1.15], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bg }}>
      <Audio src={staticFile("narration.mp3")} />

      {/* Background Dinâmico */}
      <AbsoluteFill style={{ transform: `scale(${cameraScale})` }}>
        <div style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 50%, #1a1a2e 0%, #050505 100%)",
        }} />
        {/* Efeito de partículas/luz subtil */}
        <div style={{ position: "absolute", inset: 0, opacity: 0.2, backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "50px 50px" }} />
      </AbsoluteFill>

      {/* Legendas estilo "Hormozi" */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        {words.map((word, i) => {
          const isVisible = frame >= word.start && frame < word.end;
          if (!isVisible) return null;

          const progress = spring({
            frame: frame - word.start,
            fps,
            config: { damping: 10 }
          });

          return (
            <div
              key={i}
              style={{
                fontSize: 120,
                fontWeight: 900,
                color: word.color || THEME.text,
                textTransform: "uppercase",
                textAlign: "center",
                transform: `scale(${progress})`,
                textShadow: "0 10px 20px rgba(0,0,0,0.5)",
                padding: "0 20px"
              }}
            >
              {word.text}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export default ModernViralShort;
