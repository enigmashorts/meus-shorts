import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, staticFile, Audio, interpolate } from "remotion";

const THEME = {
  bg: "#0b0f19",
  text: "#FFFFFF",
  highlight: "#FFD700",
  louvre: "#3b82f6",
  thief: "#ef4444",
};

// Roteiro do Short: O Ladrão que tentou roubar o Louvre
const scenes = [
  { start: 0.0, end: 3.5, text: "HE WALKED INTO THE LOUVRE WITH A PAINTING UNDER HIS ARM," },
  { start: 3.5, end: 7.0, text: "PROUDLY HANGING IT ON THE WALL BEFORE ANYONE NOTICED." },
  { start: 7.0, end: 11.2, text: "THE GUARDS WALKED PAST IT FOR HOURS, ADMIRING THE NEW MASTERPIECE." },
  { start: 11.2, end: 15.5, text: "UNTIL VINCENZO PERUGGIA REALIZED SOMETHING HILARIOUS:" },
  { start: 15.5, end: 20.0, text: "HE HAD JUST STOLEN THE MONA LISA... BY PUTTING IT THERE TO SEE HOW IT LOOKED!" },
];

export const ModernViralShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  const activeScene = scenes.find(s => currentTime >= s.start && currentTime < s.end) || scenes[scenes.length - 1];
  const sceneFrame = frame - (activeScene.start * fps);

  const zoom = interpolate(sceneFrame, [0, 150], [1, 1.12], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bg, overflow: "hidden" }}>
      {/* Áudio (ou efeito sonoro/voz se disponível) */}
      {/* <Audio src={staticFile("narration.mp3")} /> */}

      {/* Fundo 3D Estilizado - Estilo Ricks Clips / Louvre */}
      <AbsoluteFill style={{ transform: `scale(${zoom})`, justifyContent: "center", alignItems: "center" }}>
        <div style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 30%, #1e293b 0%, #0b0f19 80%)",
        }} />

        {/* Moldura do Louvre / Galeria */}
        <div style={{
          position: "absolute",
          width: 420,
          height: 520,
          border: "16px solid #d4af37",
          boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#111827"
        }}>
          {/* Obra de Arte / Quadro */}
          <div style={{
            fontSize: 28,
            color: "#9ca3af",
            fontWeight: "bold",
            textAlign: "center",
            padding: "20px"
          }}>
            MONA LISA 🖼️
          </div>
        </div>

        {/* Personagem Stickman */}
        <div style={{ position: "absolute", bottom: "15%", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 65, height: 65, borderRadius: "50%", backgroundColor: "#FFFFFF", border: "4px solid #000" }} />
          <div style={{ width: 8, height: 120, backgroundColor: "#FFFFFF" }} />
        </div>
      </AbsoluteFill>

      {/* Legendas Estilo Hormozi */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 50px" }}>
        <div
          style={{
            fontSize: 75,
            fontWeight: 900,
            color: THEME.text,
            textTransform: "uppercase",
            textAlign: "center",
            lineHeight: 1.2,
            textShadow: "0 8px 16px rgba(0,0,0,0.9), 0 0 40px rgba(0,0,0,0.7)",
            transform: `scale(${spring({ frame: sceneFrame, fps, config: { damping: 12, stiffness: 120 } })})`,
            maxWidth: "950px"
          }}
        >
          {activeScene.text}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export default ModernViralShort;