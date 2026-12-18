import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, staticFile, Audio } from "remotion";

export const ModernViralShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Debug visual: If we see this, the component is mounted!
  const isMounted = frame > 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a12", color: "white", padding: 50 }}>
      {/* Audio check */}
      <Audio src={staticFile("narration.mp3")} />

      {/* Visual Feedback */}
      <h1>Modern Viral Short</h1>
      <p>Frame: {frame}</p>
      <p>Status: {isMounted ? "Mounted & Rendering" : "Waiting..."}</p>

      {/* Decorative element to ensure something is drawn */}
      <div style={{
        width: 200,
        height: 200,
        background: "linear-gradient(45deg, #00FF66, #00E5FF)",
        borderRadius: "20px",
        marginTop: 50,
        transform: `rotate(${frame * 2}deg)`
      }} />
    </AbsoluteFill>
  );
};

export default ModernViralShort;
