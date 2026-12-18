import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, staticFile, Audio, interpolate } from "remotion";

// Estilo "Hormozi" Moderno
const THEME = {
  bg: "#050505",
  text: "#FFFFFF",
  highlight: "#FFD700", // Gold
  accent: "#00FF66",    // Neon Green
};

// Estrutura de cenas baseada no script do "Why Perfect Railroads Don't Work"
const scenes = [
  { text: "HE CUT GAPS INTO EVERY RAIL.", start: 0, duration: 3.0, bg: "#1a1a2e" },
  { text: "HIS FURIOUS BOSS DEMANDED ANSWERS,", start: 3.0, duration: 2.2, bg: "#2e1a1a" },
  { text: "BUT THE YOUNG ENGINEER REFUSED TO STOP.", start: 5.2, duration: 2.4, bg: "#1a2e1a" },
  { text: "SUMMER HEAT EXPANDED STEEL.", start: 7.6, duration: 2.6, bg: "#2e2e1a" },
  { text: "HIS GAPS CLOSED SAFELY WHILE RIVALS BUCKLED.", start: 10.2, duration: 3.0, bg: "#1a1a2e" },
  { text: "THE TRACKS BUCKLED UNDER HEAT,", start: 13.2, duration: 2.5, bg: "#2e1a1a" },
  { text: "AND HIS RAILROAD WON.", start: 15.7, duration: 4.0, bg: "#1a2e1a" },
];

export const ModernViralShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Encontrar cena atual
  const currentTime = frame / fps;
  const currentScene = scenes.find(s => currentTime >= s.start && currentTime < s.start + s.duration) || scenes[0];

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bg }}>
      <Audio src={staticFile("narration.mp3")} />

      {/* Cenário de Fundo Dinâmico */}
      <AbsoluteFill style={{
        backgroundColor: currentScene.bg,
        transition: "background-color 0.5s ease"
      }}>
         <div style={{ position: "absolute", inset: 0, opacity: 0.1, backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "50px 50px" }} />
      </AbsoluteFill>

      {/* Legendas Dinâmicas Estilo Hormozi */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            fontSize: 100,
            fontWeight: 900,
            color: THEME.text,
            textTransform: "uppercase",
            textAlign: "center",
            padding: "0 40px",
            textShadow: "0 10px 20px rgba(0,0,0,0.8)",
            transform: `scale(${spring({ frame: frame - (currentScene.start * fps), fps, config: { damping: 10 } })})`
          }}
        >
          {currentScene.text}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export default ModernViralShort;
