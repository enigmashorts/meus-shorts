import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, staticFile, Audio, interpolate } from "remotion";

const THEME = {
  bg: "#0d1117",
  text: "#FFFFFF",
  highlight: "#FFD700",
  rail: "#8b949e",
  boss: "#ff6b6b",
  engineer: "#51cf66",
};

// Cenas exatas baseadas no vídeo do Ricks Clips
const scenes = [
  {
    id: 1,
    start: 0,
    end: 3.5,
    text: "HE CUT GAPS INTO EVERY RAIL.",
    desc: "Engenheiro a cortar carris de comboio"
  },
  {
    id: 2,
    start: 3.5,
    end: 7.5,
    text: "HIS FURIOUS BOSS DEMANDED ANSWERS, BUT THE YOUNG ENGINEER REFUSED TO STOP.",
    desc: "Chefe furioso a gritar"
  },
  {
    id: 3,
    start: 7.5,
    end: 12.0,
    text: "SUMMER HEAT EXPANDED STEEL.",
    desc: "Sol escaldante e carris a expandir"
  },
  {
    id: 4,
    start: 12.0,
    end: 16.5,
    text: "HIS GAPS CLOSED SAFELY WHILE RIVALS BUCKLED.",
    desc: "Carris a encaixar perfeitamente"
  },
  {
    id: 5,
    start: 16.5,
    end: 22.0,
    text: "THE TRACKS BUCKLED UNDER HEAT, AND HIS RAILROAD WON.",
    desc: "Carris dos rivais a partir e vitória"
  },
];

export const ModernViralShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Encontrar a cena atual
  const activeScene = scenes.find(s => currentTime >= s.start && currentTime < s.end) || scenes[0];
  const sceneFrame = frame - (activeScene.start * fps);

  // Animação de zoom e pan cinematográfico estilo Ricks Clips
  const zoom = interpolate(sceneFrame, [0, (activeScene.end - activeScene.start) * fps], [1, 1.12], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bg, overflow: "hidden" }}>
      {/* Áudio Original Exato do Vídeo */}
      <Audio src={staticFile("narration.mp3")} />

      {/* Camada Visual de Fundo (Cenário 3D Minimalista / Estilo Ricks Clips) */}
      <AbsoluteFill style={{ transform: `scale(${zoom})`, justifyContent: "center", alignItems: "center" }}>

        {/* Fundo com gradiente de ambiente e grelha de perspectiva */}
        <div style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 30%, #1f293d 0%, #0d1117 70%)",
        }} />

        {/* Linha do Horizonte e Carris de Comboio 3D Simulado */}
        <div style={{
          position: "absolute",
          bottom: 0,
          width: "100%",
          height: "50%",
          background: "linear-gradient(to bottom, transparent, #161b22)",
          perspective: 400,
        }}>
          {/* Carris */}
          <div style={{
            position: "absolute",
            left: "30%",
            right: "30%",
            bottom: 0,
            height: "100%",
            borderLeft: "8px solid #8b949e",
            borderRight: "8px solid #8b949e",
            transform: "rotateX(60deg)",
            transformOrigin: "bottom center",
            boxShadow: "0 0 20px rgba(0,0,0,0.8)"
          }}>
            {/* Travessas de madeira */}
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i} style={{
                position: "absolute",
                top: `${i * 45}px`,
                left: "-25px",
                right: "-25px",
                height: "15px",
                backgroundColor: "#484f58",
                borderRadius: "3px"
              }} />
            ))}
          </div>
        </div>

        {/* Personagens Stickman Estilizadas (Cena 1 a 5) */}
        <div style={{ position: "absolute", top: "45%", display: "flex", gap: "60px", alignItems: "center" }}>

          {/* Stickman 1 (Engenheiro / Protagonista) */}
          <div style={{ transform: `translateY(${Math.sin(sceneFrame * 0.1) * 5}px)` }}>
            {/* Cabeça */}
            <div style={{ width: 60, height: 60, borderRadius: "50%", backgroundColor: THEME.text, border: "4px solid #000", margin: "0 auto", position: "relative" }}>
              {/* Chapéu de engenheiro */}
              <div style={{ position: "absolute", top: -15, left: -10, width: 80, height: 20, backgroundColor: THEME.engineer, borderRadius: "4px" }} />
            </div>
            {/* Corpo */}
            <div style={{ width: 6, height: 110, backgroundColor: THEME.text, margin: "0 auto" }} />
          </div>

          {/* Stickman 2 (Chefe Furioso - visível na Cena 2) */}
          {activeScene.id === 2 && (
            <div style={{ transform: "scale(1.1)", animation: "shake 0.2s infinite" }}>
              <div style={{ width: 60, height: 60, borderRadius: "50%", backgroundColor: THEME.boss, border: "4px solid #000", margin: "0 auto", position: "relative" }}>
                {/* Expressão zangada */}
                <div style={{ position: "absolute", top: 20, left: 12, width: 36, height: 6, backgroundColor: "#000", transform: "rotate(15deg)" }} />
              </div>
              <div style={{ width: 6, height: 110, backgroundColor: THEME.boss, margin: "0 auto" }} />
            </div>
          )}

        </div>

        {/* Indicador de Contexto / Descrição Visual da Cena */}
        <div style={{
          position: "absolute",
          top: "80px",
          backgroundColor: "rgba(0,0,0,0.6)",
          padding: "8px 20px",
          borderRadius: "20px",
          color: "#8b949e",
          fontSize: 16,
          letterSpacing: "2px",
          textTransform: "uppercase",
          border: "1px solid rgba(255,255,255,0.1)"
        }}>
          {activeScene.desc}
        </div>

      </AbsoluteFill>

      {/* Legendas Dinâmicas Estilo Hormozi (Centralizadas, Grandes e Impactantes) */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 50px" }}>
        <div
          style={{
            fontSize: 75,
            fontWeight: 900,
            color: THEME.text,
            textTransform: "uppercase",
            textAlign: "center",
            lineHeight: 1.2,
            textShadow: "0 6px 12px rgba(0,0,0,0.9), 0 0 30px rgba(0,0,0,0.8)",
            transform: `scale(${spring({ frame: sceneFrame, fps, config: { damping: 12, stiffness: 100 } })})`,
            maxWidth: "900px"
          }}
        >
          {activeScene.text}
        </div>
      </AbsoluteFill>

    </AbsoluteFill>
  );
};

export default ModernViralShort;