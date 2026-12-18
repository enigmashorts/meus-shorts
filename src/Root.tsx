import { ModernViralShort } from "./ModernViralShort";
import { Composition } from "remotion";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ModernViralShort"
        component={ModernViralShort}
        durationInFrames={3834}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
    </>
  );
};
