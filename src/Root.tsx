import { ModernViralShort } from "./ModernViralShort";
import { AnimatedEnigmaShort } from "./AnimatedEnigmaShort";
import { Composition } from "remotion";

export const RemotionRoot: React.FC = () => {
  const fps = 30;

  // Calculate durationInFrames from actual MP3 duration + 0.5s buffer
  // Actual narration duration: 29.376s (from ffprobe). Using 29.376 to match audio.
  // + 0.5s buffer for ending grace period.
  const narrationTotalDuration = 37.656;  // Auto-synced from narration.mp3
  const durationInFrames = Math.round((narrationTotalDuration + 0.5) * fps);

  return (
    <>
      <Composition
        id="ModernViralShort"
        component={ModernViralShort}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
      <Composition
        id="AnimatedEnigmaShort"
        component={AnimatedEnigmaShort}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
    </>
  );
};