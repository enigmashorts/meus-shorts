import { ModernViralShort } from "./ModernViralShort";
import { Composition } from "remotion";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ModernViralShort"
        component={ModernViralShort}
        durationInFrames={960} // 32 segundos a 30fps para a narração do roubo da Mona Lisa
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
    </>
  );
};
