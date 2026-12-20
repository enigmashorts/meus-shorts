import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, staticFile, Audio, interpolate } from "remotion";

const THEME = {
  bg: "#0b0f19",
  text: "#FFFFFF",
  highlight: "#FFD700",
};

const scenes = [
  { start: 0.0, end: 3.5, text: "Apenas 5% das pessoas conseguem enriquecer. O resto desiste." },
  { start: 3.5, end: 7.0, text: "Porquê? Não é sorte. Nem inteligência. É o teu cérebro." },
  { start: 7.0, end: 11.2, text: "Ele quer segurança. Não risco. Por isso trabalhas grátis." },
  { start: 11.2, end: 15.5, text: "Mas os 5% fazem o oposto. Eles pagam para aprender." },
  { start: 15.5, end: 20.0, text: "Compra tempo. Não coisas. Contrata mentores. Não amigos que te travam." },
  { start: 20.0, end: 24.0, text: "1% melhor por dia. Em um ano és 37x melhor." },
  { start: 24.0, end: 28.0, text: "A matemática não mente. Vai doer. Vais estar sozinho." },
  { start: 28.0, end: 31.0, text: "Vão rir. Mas no final tu vences." },
  { start: 31.0, end: 35.0, text: "O segredo não é trabalhar duro. É trabalhar diferente." },
  { start: 35.0, end: 39.0, text: "Enquanto eles dormem... Tu constróis o futuro." },
  { start: 39.0, end: 42.0, text: "Que lado escolhes hoje? Decide o teu 1%." },
  { start: 42.0, end: 44.0, text: "Os 5% esperam por ti." },
  { start: 44.0, end: 49.0, text: "Citação inspiradora sobre persistência" },
  { start: 49.0, end: 54.0, text: "Call to action: Comece seu caminho" },
  { start: 54.0, end: 57.6, text: "Último frame com destaque" },
];

// SFX files for scene transitions
const sfxFiles = {
  transition: "public/sfx/whoosh-transition.wav",
  short: "public/sfx/whoosh-short.wav",
  long: "public/sfx/whoosh-long.wav"
};

export const ModernViralShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  const activeScene = scenes.find(s => currentTime >= s.start && currentTime < s.end) || scenes[scenes.length - 1];
  const sceneFrame = frame - (activeScene.start * fps);

  // Slow Ken Burns zoom/pan effect - suave zoom in/out estilo Ricks Clips
  const progress = currentTime / 1740; // 1740 frames = 58s at 30fps
  const zoom = interpolate(progress, [0, 1], [1, 1.1], { extrapolateRight: "clamp" });
  const offsetX = interpolate(progress, [0, 1], [-0.05, 0.05], { extrapolateRight: "clamp" });
  const offsetY = interpolate(progress, [0, 1], [-0.03, 0.03], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bg, overflow: "hidden" }}>
      <Audio src={staticFile("narration_new_short.mp3")} />

      {/* Fundo escuro com vinheta estilo Ricks Clips */}
      <div style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(circle at 50% 20%, #1e293b 0%, #0b0f19 80%)",
        overflow: "hidden"
      }} />

      {/* Área central com imagem e zoom suave - estilo Ken Burns */}
      <div style={{
        position: "absolute",
        width: "100%",
        height: "100%",
        top: 0,
        left: 0,
        transform: `scale(${zoom}) translateX(${offsetX * 100}%) translateY(${offsetY * 100}%)`,
        overflow: "hidden"
      }}>
        {/* Imagem em ecrã inteiro carregada via staticFile() */}
        <img
          src={staticFile("images/mona-lisa.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />

        {/* Legendas grandes e legíveis sincronizadas com a voz - estilo Hormozi/Ricks Clips */}
        <div style={{
          position: "absolute",
          bottom: "8%",
          left: "50%",
          transform: "translateX(-50%)",
          color: THEME.text,
          fontSize: 96,
          fontWeight: 900,
          textTransform: "uppercase",
          textAlign: "center",
          lineHeight: 1.1,
          textShadow: "0 8px 16px rgba(0,0,0,0.9), 0 0 60px rgba(0,0,0,0.8)",
          letterSpacing: "3px",
          maxWidth: "90%",
          width: "90%",
        }}>
          {activeScene.text}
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
          width: "50%",
          height: "50%",
          top: "25%",
          left: "25%",
          border: "4px solid #FFD700",
          borderRadius: "30px",
          pointerEvents: "none",
          opacity: 0.2,
          zIndex: 10,
        }} />
      </div>
    </AbsoluteFill>
  );
};

export default ModernViralShort;