import { ViralStickmanShortComposition } from "./ViralStickmanShortComposition";
import { AutomationShort } from "./AutomationShort";
import { Composition } from "remotion";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AutomationShort"
        component={AutomationShort}
        durationInFrames={3834}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
    </>
  );
};
