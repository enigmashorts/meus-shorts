import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, staticFile, Audio } from "remotion";

// Modern color palette
const COLOR_BG_GRADIENT_START = "#0a0a12";
const COLOR_BG_GRADIENT_END = "#121225";
const COLOR_PRIMARY = "#00FF66"; // Neon green
const COLOR_SECONDARY = "#FFD700"; // Gold
const COLOR_TEXT = "#FFFFFF";
const COLOR_ACCENT = "#00E5FF"; // Electric cyan

export const ModernViralShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // Subtle continuous camera zoom for dynamic feel
  const cameraScale = interpolate(frame, [0, 300], [1, 1.08], { extrapolateRight: "clamp" });

  // Word timestamps example
  const words = [
    { text: "ESTE", start: 0, end: 15, color: COLOR_TEXT },
    { text: "É O NOVO", start: 15, end: 35, color: COLOR_TEXT },
    { text: "ESTILO", start: 35, end: 60, color: COLOR_PRIMARY },
    { text: "DARK TECH", start: 60, end: 90, color: COLOR_SECONDARY },
    { text: "PROFISSIONAL", start: 90, end: 130, color: COLOR_ACCENT },
  ];

  const currentWord = words.find((w) => frame >= w.start && frame < w.end);

  return (
    <AbsoluteFill style={{ backgroundColor: COLOR_BG_GRADIENT_START, overflow: "hidden" }}>
      {/* Background narration and audio */}
      <Audio src={staticFile("narration.mp3")} />
      <Audio src={staticFile("audio.mp3")} volume={0.1} />

      {/* Dynamic Motion Background */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          transform: `scale(${cameraScale})`,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* Glow Blobs */}
        <div
          style={{
            position: "absolute",
            width: 600,
            height: 600,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${COLOR_PRIMARY}22 0%, transparent 70%)`,
            filter: "blur(80px)",
            top: "20%",
            left: "10%",
            transform: `translate(${Math.sin(frame / 30) * 30}px, ${Math.cos(frame / 30) * 30}px)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 700,
            height: 700,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${COLOR_ACCENT}22 0%, transparent 70%)`,
            filter: "blur(100px)",
            bottom: "15%",
            right: "5%",
            transform: `translate(${Math.cos(frame / 25) * 40}px, ${Math.sin(frame / 25) * 40}px)`,
          }}
        />

        {/* Tech Grid Pattern */}
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
            opacity: 0.3,
          }}
        />

        {/* Modern Kinetic Subtitle / Caption Card */}
        {currentWord && (
          <div
            style={{
              zIndex: 10,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "40px 60px",
              background: "rgba(255, 255, 255, 0.03)",
              backdropFilter: "blur(16px)",
              borderRadius: "24px",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              boxShadow: "0 30px 60px rgba(0, 0, 0, 0.4)",
              transform: `scale(${spring({ frame: frame - currentWord.start, fps, config: { damping: 12 } })})`,
            }}
          >
            <span
              style={{
                fontFamily: "Arial, sans-serif",
                fontWeight: 900,
                fontSize: 90,
                color: currentWord.color,
                letterSpacing: "2px",
                textShadow: `0 0 20px ${currentWord.color}88`,
                textAlign: "center",
              }}
            >
              {currentWord.text}
            </span>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export default ModernViralShort;
