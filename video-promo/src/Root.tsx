import { Composition, Folder } from "remotion";
import { Intro } from "./scenes/Intro";
import { Outro } from "./scenes/Outro";
import { SceneChoose } from "./scenes/SceneChoose";
import { SceneEpic } from "./scenes/SceneEpic";
import { ScenePay } from "./scenes/ScenePay";
import { SceneReceive } from "./scenes/SceneReceive";
import { TioFlashPromo } from "./TioFlashPromo";

const W = 1080;
const H = 1920;
const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TioFlashPromo"
        component={TioFlashPromo}
        durationInFrames={440}
        fps={FPS}
        width={W}
        height={H}
      />

      {/* Cada escena, previsualizable y editable por separado */}
      <Folder name="Escenas">
        <Composition
          id="Intro"
          component={Intro}
          durationInFrames={50}
          fps={FPS}
          width={W}
          height={H}
        />
        <Composition
          id="1-Elige"
          component={SceneChoose}
          durationInFrames={95}
          fps={FPS}
          width={W}
          height={H}
        />
        <Composition
          id="2-Epic"
          component={SceneEpic}
          durationInFrames={75}
          fps={FPS}
          width={W}
          height={H}
        />
        <Composition
          id="3-Pago"
          component={ScenePay}
          durationInFrames={90}
          fps={FPS}
          width={W}
          height={H}
        />
        <Composition
          id="4-Recibe"
          component={SceneReceive}
          durationInFrames={110}
          fps={FPS}
          width={W}
          height={H}
        />
        <Composition
          id="Outro"
          component={Outro}
          durationInFrames={70}
          fps={FPS}
          width={W}
          height={H}
        />
      </Folder>
    </>
  );
};
