import { ModernViralShort } from "./ModernViralShort";
import { Composition } from "remotion";

export const RemotionRoot: React.FC = () => {
  const fps = 30;

  // Calculate durationInFrames from actual MP3 duration + 0.5s buffer
  // We'll set it dynamically; default will be overridden by the audio duration
  const narrationTotalDuration = 44.779; // Based on narration_words.json last word end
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
    </>
  );
};