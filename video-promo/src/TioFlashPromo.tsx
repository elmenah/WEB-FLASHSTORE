import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { useVideoConfig } from "remotion";
import { Intro } from "./scenes/Intro";
import { Outro } from "./scenes/Outro";
import { SceneChoose } from "./scenes/SceneChoose";
import { SceneEpic } from "./scenes/SceneEpic";
import { ScenePay } from "./scenes/ScenePay";
import { SceneReceive } from "./scenes/SceneReceive";

// Video principal: explica el flujo de compra de Tio Flashstore en 6 escenas.
// Ritmo rápido con movimientos de cámara. Duración = suma de secuencias (490)
// menos las 5 transiciones (5x10=50) = 440 frames (~14.7s a 30fps).
export const TioFlashPromo: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = () => linearTiming({ durationInFrames: 10 });

  return (
    <TransitionSeries>
      <TransitionSeries.Sequence name="Intro" durationInFrames={50} premountFor={fps}>
        <Intro />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={t()}
      />
      <TransitionSeries.Sequence
        name="1-Elige"
        durationInFrames={95}
        premountFor={fps}
      >
        <SceneChoose />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-bottom" })}
        timing={t()}
      />
      <TransitionSeries.Sequence
        name="2-Epic"
        durationInFrames={75}
        premountFor={fps}
      >
        <SceneEpic />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={t()}
      />
      <TransitionSeries.Sequence
        name="3-Pago"
        durationInFrames={90}
        premountFor={fps}
      >
        <ScenePay />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t()} />
      <TransitionSeries.Sequence
        name="4-Recibe"
        durationInFrames={110}
        premountFor={fps}
      >
        <SceneReceive />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t()} />
      <TransitionSeries.Sequence name="Outro" durationInFrames={70} premountFor={fps}>
        <Outro />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
