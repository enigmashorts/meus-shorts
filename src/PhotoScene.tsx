import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

type PhotoSceneProps = {
  sceneIndex: number;
  durationInFrames: number;
};

export const PhotoScene: React.FC<PhotoSceneProps> = ({ sceneIndex, durationInFrames }) => {
  const frame = useCurrentFrame();
  const idx = Math.min(8, Math.max(1, sceneIndex));
  const p = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const scale = interpolate(p, [0, 1], [1.0, 1.06]);
  const y = interpolate(p, [0, 1], [0, -20]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Img
        src={staticFile(`images/scene${idx}.jpg`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translateY(${y}px)`,
          transformOrigin: "center center",
        }}
      />
    </AbsoluteFill>
  );
};
